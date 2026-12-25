import {
  AppstoreOutlined,
  BarChartOutlined,
  BookOutlined,
  CodeOutlined,
  DashboardOutlined,
  DownOutlined,
  ExportOutlined,
  GlobalOutlined,
  HeartOutlined,
  KeyOutlined,
  LogoutOutlined,
  MailOutlined,
  MenuOutlined,
  ProjectOutlined,
  SafetyCertificateOutlined,
  SafetyOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Form,
  Grid,
  Input,
  Layout,
  Menu,
  Modal,
  Space,
  Tag,
  Typography,
  message,
  type MenuProps,
} from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { cmsApi, loadSession, saveSession } from '../services/api';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

const PORTFOLIO_WEB_URL =
  import.meta.env.VITE_PORTFOLIO_WEB_URL || 'http://localhost:5173';

export const CmsLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const screens = useBreakpoint();
  const isMobile = !screens.lg;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newContactsCount, setNewContactsCount] = useState(0);
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdForm] = Form.useForm();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!can('CONTACT', 'LIST')) return;
    let active = true;
    cmsApi.dashboard
      .stats()
      .then((res) => {
        if (active) setNewContactsCount(res.newContacts ?? 0);
      })
      .catch(() => {
        // Silent background badge refresh
      });
    return () => {
      active = false;
    };
  }, [can, pathname]);

  const menuItems: NonNullable<MenuProps['items']> = [
    {
      type: 'group',
      label: !collapsed || isMobile ? 'RINGKASAN' : undefined,
      children: [
        {
          key: '/',
          icon: <DashboardOutlined />,
          label: 'Dashboard',
        },
        ...(can('PROJECT', 'LIST') || can('CONTACT', 'LIST') || can('SITE_PROFILE', 'DETAIL')
          ? [
              {
                key: '/analytics',
                icon: <BarChartOutlined />,
                label: 'Analytics',
              },
            ]
          : []),
        ...(can('CONTACT', 'LIST')
          ? [
              {
                key: '/contacts',
                icon: <MailOutlined />,
                label: (
                  <div className="flex items-center justify-between pr-1">
                    <span>Contact Inbox</span>
                    {newContactsCount > 0 && (
                      <Badge
                        count={newContactsCount}
                        size="small"
                        color="#4F46E5"
                      />
                    )}
                  </div>
                ),
              },
            ]
          : []),
      ],
    },
    {
      type: 'group',
      label: !collapsed || isMobile ? 'KONTEN PORTOFOLIO' : undefined,
      children: [
        ...(can('SITE_PROFILE', 'DETAIL')
          ? [
              {
                key: '/profile',
                icon: <GlobalOutlined />,
                label: 'Hero, Resume & Texts',
              },
            ]
          : []),
        ...(can('SKILL', 'LIST')
          ? [{ key: '/skills', icon: <CodeOutlined />, label: 'Skills & Stack' }]
          : []),
        ...(can('PROJECT', 'LIST')
          ? [{ key: '/projects', icon: <ProjectOutlined />, label: 'Projects' }]
          : []),
        ...(can('EXPERIENCE', 'LIST')
          ? [
              {
                key: '/experiences',
                icon: <SolutionOutlined />,
                label: 'Work Experience',
              },
            ]
          : []),
        ...(can('EDUCATION', 'LIST')
          ? [
              {
                key: '/educations',
                icon: <BookOutlined />,
                label: 'Education & Bootcamps',
              },
            ]
          : []),
        ...(can('CERTIFICATE', 'LIST')
          ? [
              {
                key: '/certificates',
                icon: <SafetyCertificateOutlined />,
                label: 'Certificates',
              },
            ]
          : []),
        ...(can('LETTER', 'DETAIL')
          ? [
              {
                key: '/letters',
                icon: <HeartOutlined />,
                label: 'Private Letter',
              },
            ]
          : []),
      ],
    },
    ...(can('USER', 'LIST') || can('ROLE', 'LIST')
      ? [
          {
            type: 'group' as const,
            label: !collapsed || isMobile ? 'AKSES & TIM' : undefined,
            children: [
              ...(can('USER', 'LIST')
                ? [{ key: '/users', icon: <TeamOutlined />, label: 'Users' }]
                : []),
              ...(can('ROLE', 'LIST')
                ? [
                    {
                      key: '/roles',
                      icon: <SafetyOutlined />,
                      label: 'Roles & Permissions',
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
  ];

  const handlePasswordChange = async (values: {
    currentPassword: string;
    newPassword: string;
  }) => {
    setPwdLoading(true);
    try {
      const res = await cmsApi.auth.changePassword(
        values.currentPassword,
        values.newPassword,
      );
      const session = loadSession();
      if (session) {
        saveSession({
          ...session,
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        });
      }
      message.success('Password berhasil diperbarui.');
      setPwdModalOpen(false);
      pwdForm.resetFields();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal mengubah password');
    } finally {
      setPwdLoading(false);
    }
  };

  const renderBrandHeader = (compact = false) => (
    <div className="h-16 px-4 flex items-center gap-3 border-b border-white/10">
      <div className="w-9 h-9 rounded-lg bg-[#FFE066] text-[#18181B] border-2 border-[#0F172A] shadow-[2px_2px_0_0_#4F46E5] flex items-center justify-center font-black shrink-0">
        <AppstoreOutlined />
      </div>
      {!compact && (
        <div className="leading-tight overflow-hidden">
          <div className="font-extrabold text-sm text-white tracking-tight truncate">
            RIKKRIUK CMS
          </div>
          <div className="text-[11px] text-indigo-300 font-mono-cms truncate">
            PORTFOLIO STUDIO
          </div>
        </div>
      )}
    </div>
  );

  const renderMenu = () => (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[pathname]}
      items={menuItems}
      onClick={({ key }) => {
        if (key.startsWith('/')) navigate(key);
      }}
      style={{ background: '#0F172A', paddingInline: 8, marginTop: 6 }}
    />
  );

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'identity',
      disabled: true,
      label: (
        <div className="py-1">
          <div className="font-bold text-slate-900 text-xs">
            {user?.name || user?.username || 'Admin'}
          </div>
          <div className="text-[11px] text-slate-500">{user?.email}</div>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'password',
      icon: <KeyOutlined />,
      label: 'Ubah Password',
      onClick: () => setPwdModalOpen(true),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      danger: true,
      label: 'Keluar',
      onClick: logout,
    },
  ];

  return (
    <Layout className="min-h-screen bg-[#F8FAFC]">
      {!isMobile && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={256}
          collapsedWidth={80}
          theme="dark"
          className="cms-sider"
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            height: '100vh',
            zIndex: 40,
            background: '#0F172A',
            borderRight: '1px solid #1E293B',
          }}
        >
          <div className="h-[calc(100vh-48px)] flex flex-col overflow-y-auto">
            {renderBrandHeader(collapsed)}
            {renderMenu()}
          </div>
        </Sider>
      )}

      <Drawer
        placement="left"
        open={isMobile && mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        width={272}
        styles={{
          body: { padding: 0, background: '#0F172A' },
          header: { display: 'none' },
        }}
      >
        {renderBrandHeader(false)}
        {renderMenu()}
      </Drawer>

      <Layout
        className="bg-[#F8FAFC] min-h-screen"
        style={{
          marginLeft: !isMobile ? (collapsed ? 80 : 256) : 0,
          transition: 'margin-left 0.2s cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <Header
          className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md"
          style={{
            background: 'rgba(255,255,255,0.94)',
            height: 64,
            paddingInline: isMobile ? 16 : 28,
          }}
        >
          <Space size={12}>
            {isMobile && (
              <Button
                icon={<MenuOutlined />}
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
              />
            )}
            <Tag
              color="indigo"
              style={{ margin: 0, fontWeight: 700, borderRadius: 6 }}
            >
              {user?.roleName || 'Admin'}
            </Tag>
            <Text strong className="hidden md:inline text-slate-700">
              {user?.name || user?.email}
            </Text>
          </Space>

          <Space size={10}>
            <Button
              href={PORTFOLIO_WEB_URL}
              target="_blank"
              rel="noreferrer"
              icon={<ExportOutlined />}
            >
              <span className="hidden sm:inline">Buka Web Live</span>
            </Button>

            <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
              <Button className="px-2.5! flex items-center gap-2">
                <Avatar
                  size="small"
                  icon={<UserOutlined />}
                  style={{ background: '#4F46E5', fontWeight: 700 }}
                >
                  {(user?.firstName?.[0] || user?.email?.[0] || 'R').toUpperCase()}
                </Avatar>
                <span className="hidden sm:inline font-semibold text-slate-700">
                  {user?.firstName || user?.username || 'Akun'}
                </span>
                <DownOutlined style={{ fontSize: 10, color: '#64748B' }} />
              </Button>
            </Dropdown>
          </Space>
        </Header>

        <Content className="p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto">{children}</div>
        </Content>
      </Layout>

      <Modal
        title="Ubah Password Akun"
        open={pwdModalOpen}
        onCancel={() => setPwdModalOpen(false)}
        footer={null}
        width={420}
      >
        <Form form={pwdForm} layout="vertical" onFinish={handlePasswordChange} className="pt-2">
          <Form.Item
            label="Password Saat Ini"
            name="currentPassword"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="Password Baru"
            name="newPassword"
            rules={[
              { required: true, message: 'Wajib diisi' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/,
                message: 'Min 8 karakter (huruf besar, kecil, angka, simbol)',
              },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={pwdLoading} block>
            Simpan Password Baru
          </Button>
        </Form>
      </Modal>
    </Layout>
  );
};
