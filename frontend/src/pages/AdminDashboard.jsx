import { Card, Table, Button, Tag, Modal, Select, Input, message, Tabs } from 'antd';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reviewModal, setReviewModal] = useState({ visible: false, user: null });
  const [reviewData, setReviewData] = useState({ status: 'approved', memberLevel: 'basic', rejectionReason: '' });

  useEffect(() => {
    fetchPendingUsers();
    fetchAllUsers();
  }, []);

  const fetchPendingUsers = async () => {
    setLoading(true);
    try {
      const res = await request.get('/admin/users/pending');
      setPendingUsers(res.users);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await request.get('/admin/users');
      setAllUsers(res.users);
    } catch (error) {
      console.error(error);
    }
  };

  const handleReview = (user) => {
    setReviewModal({ visible: true, user });
    setReviewData({ status: 'approved', memberLevel: 'basic', rejectionReason: '' });
  };

  const submitReview = async () => {
    try {
      await request.put(`/admin/users/${reviewModal.user._id}/review`, reviewData);
      message.success('审核完成');
      setReviewModal({ visible: false, user: null });
      fetchPendingUsers();
      fetchAllUsers();
    } catch (error) {
      console.error(error);
    }
  };

  const statusMap = {
    pending: { text: '待审核', color: 'orange' },
    approved: { text: '已通过', color: 'green' },
    rejected: { text: '未通过', color: 'red' }
  };

  const columns = [
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => <Tag color={statusMap[status]?.color}>{statusMap[status]?.text}</Tag>
    },
    { 
      title: '会员等级', 
      dataIndex: 'memberLevel', 
      key: 'memberLevel',
      render: (level) => <Tag>{level}</Tag>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        record.status === 'pending' && (
          <Button type="primary" size="small" onClick={() => handleReview(record)}>
            审核
          </Button>
        )
      )
    }
  ];

  return (
    <div>
      <Card 
        title="管理后台" 
        extra={
          <Button type="primary" onClick={() => navigate('/admin/content')}>
            内容管理
          </Button>
        }
      >
        <Tabs
          items={[
            {
              key: 'pending',
              label: `待审核 (${pendingUsers.length})`,
              children: (
                <Table
                  columns={columns}
                  dataSource={pendingUsers}
                  rowKey="_id"
                  loading={loading}
                />
              )
            },
            {
              key: 'all',
              label: '所有用户',
              children: (
                <Table
                  columns={columns}
                  dataSource={allUsers}
                  rowKey="_id"
                />
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="审核用户"
        open={reviewModal.visible}
        onOk={submitReview}
        onCancel={() => setReviewModal({ visible: false, user: null })}
      >
        <div style={{ marginBottom: 16 }}>
          <p><strong>手机号：</strong>{reviewModal.user?.phone}</p>
          <p><strong>姓名：</strong>{reviewModal.user?.name}</p>
          <p><strong>邮箱：</strong>{reviewModal.user?.email}</p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label>审核结果：</label>
          <Select
            value={reviewData.status}
            onChange={(value) => setReviewData({ ...reviewData, status: value })}
            style={{ width: '100%', marginTop: 8 }}
          >
            <Select.Option value="approved">通过</Select.Option>
            <Select.Option value="rejected">拒绝</Select.Option>
          </Select>
        </div>

        {reviewData.status === 'approved' && (
          <div style={{ marginBottom: 16 }}>
            <label>会员等级：</label>
            <Select
              value={reviewData.memberLevel}
              onChange={(value) => setReviewData({ ...reviewData, memberLevel: value })}
              style={{ width: '100%', marginTop: 8 }}
            >
              <Select.Option value="basic">基础会员</Select.Option>
              <Select.Option value="silver">银牌会员</Select.Option>
              <Select.Option value="gold">金牌会员</Select.Option>
              <Select.Option value="platinum">铂金会员</Select.Option>
            </Select>
          </div>
        )}

        {reviewData.status === 'rejected' && (
          <div>
            <label>拒绝原因：</label>
            <Input.TextArea
              rows={3}
              value={reviewData.rejectionReason}
              onChange={(e) => setReviewData({ ...reviewData, rejectionReason: e.target.value })}
              style={{ marginTop: 8 }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboard;
