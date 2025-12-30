import { Card, List, Tag, Empty, Spin, Select, Space } from 'antd';
import { FileTextOutlined, VideoCameraOutlined, PictureOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import request from '../utils/request';

const ContentList = () => {
  const navigate = useNavigate();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');

  useEffect(() => {
    fetchContents();
  }, [category, type]);

  const fetchContents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (type) params.type = type;
      
      const res = await request.get('/content', { params });
      setContents(res.contents);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const typeIcons = {
    video: <VideoCameraOutlined />,
    document: <FileTextOutlined />,
    image: <PictureOutlined />
  };

  const levelColors = {
    basic: 'blue',
    silver: 'cyan',
    gold: 'gold',
    platinum: 'purple'
  };

  return (
    <Card 
      title="内容中心"
      extra={
        <Space>
          <Select
            placeholder="选择类型"
            style={{ width: 120 }}
            allowClear
            onChange={setType}
          >
            <Select.Option value="video">视频</Select.Option>
            <Select.Option value="document">文档</Select.Option>
            <Select.Option value="image">图片</Select.Option>
          </Select>
        </Space>
      }
    >
      <Spin spinning={loading}>
        {contents.length === 0 ? (
          <Empty description="暂无内容" />
        ) : (
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
            dataSource={contents}
            renderItem={(item) => (
              <List.Item>
                <Card
                  hoverable={!item.locked}
                  onClick={() => !item.locked && navigate(`/content/${item._id}`)}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: '#f0f0f0', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: 48,
                      color: '#999'
                    }}>
                      {item.locked ? <LockOutlined /> : typeIcons[item.type]}
                    </div>
                  }
                >
                  <Card.Meta
                    title={item.title}
                    description={
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <div style={{ 
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {item.description || '暂无描述'}
                        </div>
                        <div>
                          <Tag color={levelColors[item.requiredLevel]}>
                            {item.requiredLevel}
                          </Tag>
                          {item.locked && <Tag color="red">已锁定</Tag>}
                        </div>
                      </Space>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        )}
      </Spin>
    </Card>
  );
};

export default ContentList;
