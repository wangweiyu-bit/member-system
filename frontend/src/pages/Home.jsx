import { Card, Row, Col, Statistic, Alert, Button } from 'antd';
import { FileTextOutlined, UserOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import request from '../utils/request';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      const res = await request.get('/auth/me');
      setUser(res.user);
    } catch (error) {
      console.error(error);
    }
  };

  const statusMap = {
    pending: { text: '待审核', type: 'warning', desc: '您的资料正在审核中，请耐心等待' },
    approved: { text: '已通过', type: 'success', desc: '您的账号已通过审核，可以访问内容了' },
    rejected: { text: '未通过', type: 'error', desc: '您的资料未通过审核' }
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <h2>欢迎来到会员管理系统</h2>
            <p>这里有丰富的教程和视频资源，根据您的会员等级享受不同的内容访问权限</p>
          </Card>
        </Col>

        {user && !user.profileCompleted && (
          <Col span={24}>
            <Alert
              message="请完善个人资料"
              description="您还未完善个人资料，请先完善资料后等待管理员审核"
              type="info"
              showIcon
              action={
                <Button type="primary" onClick={() => navigate('/profile')}>
                  去完善
                </Button>
              }
            />
          </Col>
        )}

        {user && user.profileCompleted && (
          <Col span={24}>
            <Alert
              message={`审核状态：${statusMap[user.status]?.text}`}
              description={statusMap[user.status]?.desc + (user.rejectionReason ? `，原因：${user.rejectionReason}` : '')}
              type={statusMap[user.status]?.type}
              showIcon
            />
          </Col>
        )}

        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="会员等级"
              value={user?.memberLevel === 'pending' ? '待审核' : user?.memberLevel}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="账号状态"
              value={statusMap[user?.status]?.text}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable onClick={() => navigate('/content')} style={{ cursor: 'pointer' }}>
            <Statistic
              title="浏览内容"
              value="点击进入"
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;
