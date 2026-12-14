import {
  CheckSquareOutlined,
  ClearOutlined,
  DeleteOutlined,
  EditOutlined,
  LockOutlined,
  PlusOutlined,
  SafetyOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Drawer,
  Form,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import { useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useCmsTable } from '../hooks/useCmsTable';
import { cmsApi } from '../services/api';
import type { PermissionMap, RoleItem } from '../types';

const { Text } = Typography;

const PERMISSION_CATALOG: Array<{
  resource: string;
  label: string;
  actions: string[];
}> = [
  { resource: 'AUTH', label: 'Autentikasi Login', actions: ['LOGIN_CMS', 'LOGIN_WEB'] },
  { resource: 'SITE_PROFILE', label: 'Profil & Hero Web', actions: ['DETAIL', 'UPDATE'] },
  {
    resource: 'SKILL',
    label: 'Tech & Soft Skills',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'PROJECT',
    label: 'Portfolio Projects',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'EXPERIENCE',
    label: 'Pengalaman Kerja',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'EDUCATION',
    label: 'Pendidikan & Bootcamp',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'CERTIFICATE',
    label: 'Lisensi & Sertifikat',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'CONTACT',
    label: 'Contact Inbox',
    actions: ['LIST', 'DETAIL', 'UPDATE', 'SOFT_DELETE'],
  },
  {
    resource: 'USER',
    label: 'Manajemen User',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE', 'FORCE_DELETE'],
  },
  {
    resource: 'ROLE',
    label: 'Role & RBAC Matrix',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE', 'SOFT_DELETE', 'FORCE_DELETE'],
  },
  {
    resource: 'APP_CONFIG',
    label: 'Konfigurasi Aplikasi',
    actions: ['LIST', 'DETAIL', 'CREATE', 'UPDATE'],
  },
];

export const RolesPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<RoleItem>(cmsApi.roles.list);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<RoleItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [permissions, setPermissions] = useState<PermissionMap>({});
  const [form] = Form.useForm();

  const stats = useMemo(() => {
    const entries = Object.entries(permissions).filter(([, acts]) => acts.length > 0);
    const totalActions = entries.reduce((sum, [, acts]) => sum + acts.length, 0);
    return {
      resourceCount: entries.length,
      actionCount: totalActions,
    };
  }, [permissions]);

  const openDrawer = (item?: RoleItem) => {
    setEditing(item ?? null);
    form.resetFields();
    if (item) {
      form.setFieldsValue({
        name: item.name,
        description: item.description ?? '',
        status: item.status,
      });
      setPermissions(item.permissions || {});
    } else {
      form.setFieldsValue({
        status: 'ACTIVE',
      });
      setPermissions({
        AUTH: ['LOGIN_CMS', 'LOGIN_WEB'],
        SITE_PROFILE: ['DETAIL'],
      });
    }
    setDrawerOpen(true);
  };

  const togglePermission = (resource: string, actions: string[]) => {
    setPermissions((prev) => {
      const next = { ...prev };
      if (actions.length === 0) {
        delete next[resource];
      } else {
        next[resource] = actions;
      }
      return next;
    });
  };

  const selectAllPermissions = () => {
    const all: PermissionMap = {};
    for (const item of PERMISSION_CATALOG) {
      all[item.resource] = [...item.actions];
    }
    setPermissions(all);
  };

  const clearAllPermissions = () => {
    setPermissions({});
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name,
        description: values.description,
        status: values.status,
        permissions,
      };
      if (editing) {
        await cmsApi.roles.update(
          editing.id,
          payload as Parameters<typeof cmsApi.roles.update>[1],
        );
        message.success('Role & permissions diperbarui');
      } else {
        await cmsApi.roles.create(payload as Parameters<typeof cmsApi.roles.create>[0]);
        message.success('Role baru dibuat');
      }
      setDrawerOpen(false);
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan role');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<SafetyOutlined />}
        title="Roles & Permissions"
        subtitle="Atur grup peran RBAC dan hak akses granular ke setiap resource API CMS."
        count={table.total}
        countLabel="role"
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('ROLE', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Role
            </Button>
          )
        }
        toolbar={
          <>
            <Text type="secondary" className="text-xs">
              Role bertanda{' '}
              <Tag color="gold" style={{ marginInline: 4 }}>
                System
              </Tag>{' '}
              adalah peran bawaan sistem yang dilindungi dari penghapusan.
            </Text>
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari nama role..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 240 }}
            />
          </>
        }
      />

      <Card className="cms-table-card" styles={{ body: { padding: 0 } }}>
        <Table<RoleItem>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 740 }}
          pagination={{
            current: table.page,
            pageSize: table.pageSize,
            total: table.total,
            showSizeChanger: true,
            showTotal: (t, r) => `${r[0]}-${r[1]} dari ${t} role`,
            onChange: table.setPagination,
            style: { padding: '0 16px' },
          }}
          columns={[
            {
              title: 'Nama Role',
              width: 210,
              render: (_, row) => (
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-900">{row.name}</span>
                    {!row.isCanDeleted && (
                      <Tag
                        color="gold"
                        icon={<LockOutlined />}
                        style={{ margin: 0, fontSize: 11 }}
                      >
                        System
                      </Tag>
                    )}
                  </div>
                  {row.description && (
                    <Text type="secondary" className="text-xs block mt-0.5">
                      {row.description}
                    </Text>
                  )}
                </div>
              ),
            },
            {
              title: 'Resource Akses',
              dataIndex: 'permissions',
              minWidth: 260,
              render: (perms: PermissionMap) => {
                const entries = Object.entries(perms || {}).filter(([, acts]) => acts.length > 0);
                if (entries.length === 0) {
                  return <Text type="secondary">Belum ada izin akses</Text>;
                }
                const visible = entries.slice(0, 6);
                const remaining = entries.length - visible.length;
                return (
                  <Space size={[6, 6]} wrap>
                    {visible.map(([res, acts]) => (
                      <Tooltip key={res} title={acts.join(', ')}>
                        <Tag
                          color="indigo"
                          className="font-mono-cms"
                          style={{ margin: 0, cursor: 'help' }}
                        >
                          {res} ({acts.length})
                        </Tag>
                      </Tooltip>
                    ))}
                    {remaining > 0 && (
                      <Tooltip title={entries.slice(6).map(([r]) => r).join(', ')}>
                        <Tag style={{ margin: 0 }}>+{remaining} lainnya</Tag>
                      </Tooltip>
                    )}
                  </Space>
                );
              },
            },
            {
              title: 'Status',
              dataIndex: 'status',
              width: 115,
              render: (status: RoleItem['status']) => (
                <Tag
                  color={status === 'ACTIVE' ? 'green' : 'default'}
                  style={{ borderRadius: 999, paddingInline: 10, margin: 0 }}
                >
                  <Badge
                    status={status === 'ACTIVE' ? 'success' : 'default'}
                    text={status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  />
                </Tag>
              ),
            },
            {
              title: 'Aksi',
              width: 96,
              fixed: 'right',
              render: (_, row) => (
                <Space size={4}>
                  {can('ROLE', 'UPDATE') && (
                    <Tooltip title="Edit role & permissions">
                      <Button
                        size="small"
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openDrawer(row)}
                      />
                    </Tooltip>
                  )}
                  {can('ROLE', 'SOFT_DELETE') &&
                    (row.isCanDeleted ? (
                      <Popconfirm
                        title="Hapus role ini?"
                        description="Pastikan tidak ada user aktif yang memakai role ini."
                        okButtonProps={{ danger: true }}
                        onConfirm={async () => {
                          try {
                            await cmsApi.roles.remove(row.id);
                            message.success('Role dihapus');
                            table.reload();
                          } catch (err) {
                            message.error(
                              err instanceof Error ? err.message : 'Gagal menghapus role',
                            );
                          }
                        }}
                      >
                        <Tooltip title="Hapus role">
                          <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                        </Tooltip>
                      </Popconfirm>
                    ) : (
                      <Tooltip title="Role bawaan sistem tidak dapat dihapus">
                        <Button size="small" type="text" disabled icon={<LockOutlined />} />
                      </Tooltip>
                    ))}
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
            <SafetyOutlined className="text-indigo-600" />
            <span>{editing ? `Edit Role: ${editing.name}` : 'Tambah Role Baru'}</span>
            {editing && !editing.isCanDeleted && (
              <Tag color="gold" icon={<LockOutlined />} style={{ margin: 0 }}>
                System Role
              </Tag>
            )}
          </Space>
        }
        onClose={() => setDrawerOpen(false)}
        width={780}
        destroyOnClose
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Text type="secondary" className="text-xs">
              Terpilih: <strong>{stats.resourceCount}</strong> resource ({stats.actionCount}{' '}
              permissions)
            </Text>
            <Space>
              <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
              <Button type="primary" loading={saving} onClick={() => form.submit()}>
                {editing ? 'Simpan Perubahan' : 'Buat Role'}
              </Button>
            </Space>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Periksa kembali kolom wajib pada form role.')
          }
        >
          <div className="cms-locale-col mb-4">
            <Row gutter={12}>
              <Col xs={24} sm={15}>
                <Form.Item
                  label="Nama Role"
                  name="name"
                  rules={[{ required: true, min: 2, message: 'Nama role min. 2 karakter' }]}
                >
                  <Input placeholder="Contoh: Content Editor" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={9}>
                <Form.Item
                  label="Status"
                  name="status"
                  rules={[{ required: true, message: 'Pilih status' }]}
                >
                  <Select
                    options={[
                      { label: 'ACTIVE', value: 'ACTIVE' },
                      { label: 'INACTIVE', value: 'INACTIVE' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Form.Item label="Deskripsi" name="description" style={{ marginBottom: 0 }}>
                  <Input placeholder="Dapat mengubah konten portfolio & membalas kontak" />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pt-1">
            <div>
              <Text strong className="text-slate-900 block">
                Matrix Permissions
              </Text>
              <Text type="secondary" className="text-xs">
                Centang hak akses per resource API yang diizinkan untuk role ini.
              </Text>
            </div>
            <Space size="small">
              <Button size="small" icon={<CheckSquareOutlined />} onClick={selectAllPermissions}>
                Pilih Semua
              </Button>
              <Button size="small" icon={<ClearOutlined />} onClick={clearAllPermissions}>
                Kosongkan
              </Button>
            </Space>
          </div>

          <div className="space-y-2.5">
            {PERMISSION_CATALOG.map((item) => {
              const selected = permissions[item.resource] || [];
              const allChecked = selected.length === item.actions.length;
              return (
                <div
                  key={item.resource}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    selected.length > 0
                      ? 'border-indigo-200 bg-indigo-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Tag
                        color={selected.length > 0 ? 'indigo' : 'default'}
                        className="font-mono-cms"
                        style={{ margin: 0, fontWeight: 700 }}
                      >
                        {item.resource}
                      </Tag>
                      <Text className="text-xs text-slate-600">{item.label}</Text>
                      <Text type="secondary" className="text-xs font-mono-cms">
                        ({selected.length}/{item.actions.length})
                      </Text>
                    </div>
                    <Button
                      size="small"
                      type="link"
                      style={{ padding: 0, height: 'auto' }}
                      onClick={() =>
                        togglePermission(item.resource, allChecked ? [] : [...item.actions])
                      }
                    >
                      {allChecked ? 'Reset' : 'Pilih Semua'}
                    </Button>
                  </div>
                  <Checkbox.Group
                    options={item.actions}
                    value={selected}
                    onChange={(checked) => togglePermission(item.resource, checked as string[])}
                  />
                </div>
              );
            })}
          </div>
        </Form>
      </Drawer>
    </div>
  );
};
