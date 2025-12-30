import { Layout as AntLayout, Menu, Avatar, Dropdown, Badge, Tag } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { UserOutlined, HomeOutlined, FileTextOutlined, SettingOutlined, LogoutOutlined } from '@ant-design/icons';

const { Header, Content } = AntLayout;

const Layout = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const memberLevelMap = {
    pending: { text: '待审核', color: 'default' },
    basic: { text: '基础会员', color: 'blue' },
    silver: { text: '银牌会员', color: 'cyan' },
    gold: { text: '金牌会员', color: 'gold' },
    platinum: { text: '铂金会员', color: 'purple' }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate('/profile')
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '首页'
    },
    {
      key: '/content',
      icon: <FileTextOutlined />,
      label: '内容中心'
    }
  ];

  if (user?.role === 'admin') {
    menuItems.push({
      key: '/admin',
      icon: <SettingOutlined />,
      label: '管理后台'
    });
  }

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#001529' }}>
        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', marginRight: '50px' }}>
            会员管理系统
          </div>
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ flex: 1, minWidth: 0 }}
          />
        </div>
        
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'white' }}>
            <Avatar icon={<UserOutlined />} src={user?.avatar} style={{ marginRight: '10px' }} />
            <span style={{ marginRight: '10px' }}>{user?.name || user?.phone}</span>
            <Tag color={memberLevelMap[user?.memberLevel]?.color}>
              {memberLevelMap[user?.memberLevel]?.text}
            </Tag>
          </div>
        </Dropdown>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        <Outlet />
      </Content>
    </AntLayout>
  );
};

export default Layout;
