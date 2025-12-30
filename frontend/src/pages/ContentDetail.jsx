import { Card, Tag, Spin, Empty, Button } from 'antd';
import { ArrowLeftOutlined, EyeOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import request from '../utils/request';

const ContentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, [id]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const res = await request.get(`/content/${id}`);
      setContent(res.content);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (!content) return null;

    if (content.type === 'video') {
      return (
        <video controls style={{ width: '100%', maxHeight: '500px' }}>
          <source src={content.fileUrl} />
          您的浏览器不支持视频播放
        </video>
      );
    } else if (content.type === 'image') {
      return <img src={content.fileUrl} alt={content.title} style={{ width: '100%' }} />;
    } else {
      return (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Button type="primary" href={content.fileUrl} target="_blank">
            下载文档
          </Button>
        </div>
      );
    }
  };

  return (
    <Spin spinning={loading}>
      {content ? (
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/content')} />
              <span>{content.title}</span>
            </div>
          }
          extra={
            <div>
              <Tag color="blue">{content.category}</Tag>
              <Tag><EyeOutlined /> {content.views}</Tag>
            </div>
          }
        >
          <div style={{ marginBottom: 16 }}>
            {content.description && <p>{content.description}</p>}
          </div>
          
          {renderContent()}
        </Card>
      ) : (
        <Empty description="内容不存在" />
      )}
    </Spin>
  );
};

export default ContentDetail;
