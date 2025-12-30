import { Form, Input, Button, Card, Upload, message, Avatar } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import request from '../utils/request';

const Profile = ({ user, setUser }) => {
  const [form] = Form.useForm();
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await request.get('/users/profile');
      form.setFieldsValue(res.user);
      if (res.user.avatar) {
        setAvatar(res.user.avatar);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        if (values[key]) formData.append(key, values[key]);
      });
      
      if (avatar && typeof avatar === 'object') {
        formData.append('avatar', avatar);
      }

      const res = await request.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('user', JSON.stringify(res.user));
      setUser(res.user);
      message.success('资料更新成功');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB');
      return false;
    }
    setAvatar(file);
    return false;
  };

  return (
    <Card title="个人资料">
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Avatar size={100} icon={<UserOutlined />} src={typeof avatar === 'string' ? avatar : avatar ? URL.createObjectURL(avatar) : null} />
          <div style={{ marginTop: 16 }}>
            <Upload beforeUpload={beforeUpload} showUploadList={false}>
              <Button icon={<UploadOutlined />}>更换头像</Button>
            </Upload>
          </div>
        </div>

        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item label="邮箱" name="email" rules={[{ type: 'email', message: '请输入正确的邮箱' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item label="身份证号" name="idCard">
            <Input placeholder="请输入身份证号" />
          </Form.Item>

          <Form.Item label="地址" name="address">
            <Input.TextArea rows={3} placeholder="请输入地址" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              保存资料
            </Button>
          </Form.Item>
        </Form>
      </div>
    </Card>
  );
};

export default Profile;
