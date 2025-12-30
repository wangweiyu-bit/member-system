import { Card, Table, Button, Modal, Form, Input, Select, Upload, message } from 'antd';
import { UploadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

const AdminContent = () => {
  const navigate = useNavigate();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async () => {
    setLoading(true);
    try {
      const res = await request.get('/admin/content');
      setContents(res.contents);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (values) => {
    if (fileList.length === 0) {
      message.error('请选择文件');
      return;
    }

    const formData = new FormData();
    formData.append('file', fileList[0]);
    Object.keys(values).forEach(key => {
      formData.append(key, values[key]);
    });

    try {
      await request.post('/admin/content', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      message.success('上传成功');
      setModalVisible(false);
      form.resetFields();
      setFileList([]);
      fetchContents();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await request.delete(`/admin/content/${id}`);
      message.success('删除成功');
      fetchContents();
    } catch (error) {
      console.error(error);
    }
  };

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '分类', dataIndex: 'category', key: 'category' },
    { title: '所需等级', dataIndex: 'requiredLevel', key: 'requiredLevel' },
    { title: '浏览次数', dataIndex: 'views', key: 'views' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button danger size="small" onClick={() => handleDelete(record._id)}>
          删除
        </Button>
      )
    }
  ];

  return (
    <Card 
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin')} />
          <span>内容管理</span>
        </div>
      }
      extra={
        <Button type="primary" onClick={() => setModalVisible(true)}>
          上传内容
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={contents}
        rowKey="_id"
        loading={loading}
      />

      <Modal
        title="上传内容"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setFileList([]);
        }}
        footer={null}
      >
        <Form form={form} onFinish={handleUpload} layout="vertical">
          <Form.Item label="标题" name="title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item label="类型" name="type" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="video">视频</Select.Option>
              <Select.Option value="document">文档</Select.Option>
              <Select.Option value="image">图片</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="分类" name="category">
            <Input placeholder="例如：教程、案例等" />
          </Form.Item>

          <Form.Item label="所需等级" name="requiredLevel" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="basic">基础会员</Select.Option>
              <Select.Option value="silver">银牌会员</Select.Option>
              <Select.Option value="gold">金牌会员</Select.Option>
              <Select.Option value="platinum">铂金会员</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="文件">
            <Upload
              beforeUpload={(file) => {
                setFileList([file]);
                return false;
              }}
              fileList={fileList}
              onRemove={() => setFileList([])}
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              上传
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AdminContent;
