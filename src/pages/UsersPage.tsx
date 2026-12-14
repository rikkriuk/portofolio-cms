import {
  DeleteOutlined,
  EditOutlined,
  MailOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Divider,
  Drawer,
  Form,
  Input,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useCmsTable } from '../hooks/useCmsTable';
import { cmsApi } from '../services/api';
import type { ManagedUserItem, RoleItem } from '../types';

const { Text } = Typography;

const STATUS_META: Record<
  ManagedUserItem['status'],
  { badge: 'success' | 'default' | 'error'; color: string; label: string }
> = {
  ACTIVE: { badge: 'success', color: 'green', label: 'Active' },
  INACTIVE: { badge: 'default', color: 'default', label: 'Inactive' },
  SUSPENDED: { badge: 'error', color: 'red', label: 'Suspended' },
};

const AVATAR_BG = ['#4F46E5', '#0284C7', '#059669', '#D97706', '#7C3AED', '#DB2777'];

const getDisplayName = (user: ManagedUserItem) =>
  [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;

const getInitials = (user: ManagedUserItem) => {
  const full = getDisplayName(user).trim();
  const parts = full.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return full.slice(0, 2).toUpperCase();
};

const getAvatarColor = (seed: string) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_BG[Math.abs(hash) % AVATAR_BG.length];
};

export const UsersPage = () => {
  const { user: currentUser, can } = useAuth();
  const table = useCmsTable<ManagedUserItem, { status?: string }>(cmsApi.users.list);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedUserItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    cmsApi.roles
      .list({ limit: 50 })
      .then((res) => setRoles(res.items))
      .catch(() => {
        // Admin without ROLE:LIST can still inspect users; dropdown falls back cleanly.
      });
  }, []);

  const openDrawer = (item?: ManagedUserItem) => {
    setEditing(item ?? null);
    form.resetFields();
    if (item) {
      form.setFieldsValue({
        firstName: item.firstName ?? '',
        lastName: item.lastName ?? '',
        roleId: item.roleId,
        status: item.status,
      });
    } else {
      form.setFieldsValue({
        roleId: roles[0]?.id,
      });
    }
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      if (editing) {
        await cmsApi.users.update(editing.id, {
          firstName: values.firstName,
          lastName: values.lastName,
          roleId: values.roleId,
          status: values.status,
        });
        message.success('Data user diperbarui');
      } else {
        await cmsApi.users.create(values as Parameters<typeof cmsApi.users.create>[0]);
        message.success('User baru ditambahkan');
      }
      setDrawerOpen(false);
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<TeamOutlined />}
        title="Users Management"
        subtitle="Kelola akun pengelola CMS beserta role akses dan status keaktifannya."
        count={table.total}
        countLabel="akun"
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('USER', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah User
            </Button>
          )
        }
        toolbar={
          <>
            <Segmented
              value={table.filters.status ?? 'ALL'}
              onChange={(val) => table.setFilter('status', val === 'ALL' ? undefined : String(val))}
              options={[
                { label: 'Semua', value: 'ALL' },
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Inactive', value: 'INACTIVE' },
                { label: 'Suspended', value: 'SUSPENDED' },
              ]}
            />
            <Space wrap>
              <Input
                allowClear
                prefix={<SearchOutlined className="text-slate-400" />}
                placeholder="Cari nama, username, email..."
                value={table.search}
                onChange={(e) => table.setSearch(e.target.value)}
                style={{ width: 250 }}
              />
              {(table.search || table.filters.status) && (
                <Button size="small" type="link" onClick={table.resetFilters}>
                  Reset Filter
                </Button>
              )}
            </Space>
          </>
        }
      />

      <Card className="cms-table-card" styles={{ body: { padding: 0 } }}>
        <Table<ManagedUserItem>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 760 }}
          pagination={{
            current: table.page,
            pageSize: table.pageSize,
            total: table.total,
            showSizeChanger: true,
            showTotal: (t, r) => `${r[0]}-${r[1]} dari ${t} akun`,
            onChange: table.setPagination,
            style: { padding: '0 16px' },
          }}
          columns={[
            {
              title: 'Pengguna',
              minWidth: 230,
              render: (_, row) => {
                const isSelf = row.id === currentUser?.id;
                return (
                  <div className="flex items-center gap-3">
                    <Avatar
                      size={38}
                      style={{
                        backgroundColor: getAvatarColor(row.username || row.email),
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(row)}
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-900 truncate">
                          {getDisplayName(row)}
                        </span>
                        {isSelf && (
                          <Tag color="geekblue" style={{ margin: 0, fontSize: 11 }}>
                            Anda
                          </Tag>
                        )}
                      </div>
                      <Text type="secondary" className="text-xs font-mono-cms">
                        @{row.username}
                      </Text>
                    </div>
                  </div>
                );
              },
            },
            {
              title: 'Email',
              dataIndex: 'email',
              minWidth: 220,
              render: (email: string) => (
                <Space size={6}>
                  <MailOutlined className="text-slate-400 text-xs" />
                  <Text copyable={{ text: email }} className="text-slate-700 text-sm">
                    {email}
                  </Text>
                </Space>
              ),
            },
            {
              title: 'Role',
              width: 170,
              render: (_, row) => (
                <Tag
                  color="indigo"
                  icon={<SafetyCertificateOutlined />}
                  style={{ fontWeight: 600, borderRadius: 6 }}
                >
                  {row.role?.name || row.roleId}
                </Tag>
              ),
            },
            {
              title: 'Status',
              dataIndex: 'status',
              width: 125,
              render: (status: ManagedUserItem['status']) => {
                const meta = STATUS_META[status] ?? {
                  badge: 'default',
                  color: 'default',
                  label: status,
                };
                return (
                  <Tag
                    color={meta.color}
                    style={{ borderRadius: 999, paddingInline: 10, margin: 0 }}
                  >
                    <Badge status={meta.badge} text={meta.label} />
                  </Tag>
                );
              },
            },
            {
              title: 'Aksi',
              width: 96,
              fixed: 'right',
              render: (_, row) => (
                <Space size={4}>
                  {can('USER', 'UPDATE') && (
                    <Tooltip title="Edit user">
                      <Button
                        size="small"
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openDrawer(row)}
                      />
                    </Tooltip>
                  )}
                  {can('USER', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus user ini?"
                      description="Akun akan dinonaktifkan dari akses CMS (soft delete)."
                      okButtonProps={{ danger: true }}
                      onConfirm={async () => {
                        try {
                          await cmsApi.users.remove(row.id);
                          message.success('User dihapus');
                          table.reload();
                        } catch (err) {
                          message.error(
                            err instanceof Error ? err.message : 'Gagal menghapus user',
                          );
                        }
                      }}
                    >
                      <Tooltip title="Hapus user">
                        <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                      </Tooltip>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Drawer
        open={drawerOpen}
        title={
          <Space>
            <UserOutlined className="text-indigo-600" />
            <span>{editing ? 'Edit Akun User' : 'Tambah User Baru'}</span>
            {editing && (
              <Tag color="indigo" className="font-mono-cms" style={{ margin: 0 }}>
                @{editing.username}
              </Tag>
            )}
          </Space>
        }
        onClose={() => setDrawerOpen(false)}
        width={560}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              {editing ? 'Simpan Perubahan' : 'Buat User'}
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Periksa kembali kolom wajib pada form akun user.')
          }
        >
          {editing ? (
            <div className="cms-locale-col mb-5 flex items-center gap-3">
              <Avatar
                size={44}
                style={{
                  backgroundColor: getAvatarColor(editing.username || editing.email),
                  fontWeight: 700,
                }}
              >
                {getInitials(editing)}
              </Avatar>
              <div className="min-w-0">
                <div className="font-semibold text-slate-900">{getDisplayName(editing)}</div>
                <Text type="secondary" className="text-xs block truncate">
                  {editing.email}
                </Text>
              </div>
            </div>
          ) : (
            <div className="cms-locale-col mb-5">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
                Kredensial Login
              </div>
              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[{ required: true, type: 'email', message: 'Email valid wajib diisi' }]}
                  >
                    <Input placeholder="admin@rikkriuk.dev" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Username"
                    name="username"
                    rules={[{ required: true, min: 3, message: 'Min. 3 karakter' }]}
                  >
                    <Input placeholder="rikkriuk" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item
                    label="Password (min. 8 karakter)"
                    name="password"
                    rules={[{ required: true, min: 8, message: 'Minimal 8 karakter' }]}
                    style={{ marginBottom: 0 }}
                  >
                    <Input.Password placeholder="Minimal 8 karakter" />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          )}

          <Divider orientation="left" style={{ marginTop: 0 }}>
            Profil &amp; Hak Akses
          </Divider>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item label="Nama Depan" name="firstName">
                <Input placeholder="Riki" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="Nama Belakang" name="lastName">
                <Input placeholder="Ridwan" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={editing ? 12 : 24}>
              <Form.Item
                label="Role Akses"
                name="roleId"
                rules={[{ required: true, message: 'Pilih role user' }]}
              >
                <Select
                  showSearch
                  optionFilterProp="label"
                  options={roles.map((r) => ({ label: r.name, value: r.id }))}
                  placeholder="Pilih role"
                />
              </Form.Item>
            </Col>

            {editing && (
              <Col xs={24} sm={12}>
                <Form.Item
                  label="Status Akun"
                  name="status"
                  rules={[{ required: true, message: 'Pilih status' }]}
                >
                  <Select
                    options={[
                      { label: 'ACTIVE — Dapat login ke CMS', value: 'ACTIVE' },
                      { label: 'INACTIVE — Nonaktif sementara', value: 'INACTIVE' },
                      { label: 'SUSPENDED — Diblokir', value: 'SUSPENDED' },
                    ]}
                  />
                </Form.Item>
              </Col>
            )}
          </Row>
        </Form>
      </Drawer>
    </div>
  );
};
