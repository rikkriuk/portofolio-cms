import {
  DeleteOutlined,
  EditOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  SearchOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Divider,
  Drawer,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useState } from 'react';
import { ImageUploadField } from '../components/ImageUploadField';
import { resolvePendingUpload } from '../utils/pendingUploads';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useCmsTable } from '../hooks/useCmsTable';
import { cmsApi } from '../services/api';
import type { PortfolioExperience } from '../types';

const { Text } = Typography;

export const ExperiencesPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<PortfolioExperience>(cmsApi.experiences.list);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioExperience | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const openDrawer = (item?: PortfolioExperience) => {
    setEditing(item ?? null);
    form.resetFields();
    form.setFieldsValue(
      item ?? {
        shortCode: 'CO',
        sortOrder: table.total + 1,
        isActive: true,
        roles: [
          {
            positionId: 'FULLTIME',
            nameId: 'FULLTIME — SOFTWARE DEVELOPER',
            descriptionId: '',
            positionEn: 'FULLTIME',
            nameEn: 'FULLTIME — SOFTWARE DEVELOPER',
            descriptionEn: '',
            startAt: 2026,
            endAt: 2027,
            isOngoing: true,
          },
        ],
      },
    );
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const resolvedLogoUrl = await resolvePendingUpload(
        values.logoUrl?.trim() || null,
      );
      const payload = {
        ...values,
        logoUrl: resolvedLogoUrl || null,
        sortOrder: values.sortOrder ?? 0,
        isActive: values.isActive ?? true,
      };
      if (editing) {
        await cmsApi.experiences.update(editing.id, payload);
        message.success('Pengalaman kerja diperbarui');
      } else {
        await cmsApi.experiences.create(payload);
        message.success('Pengalaman kerja ditambahkan');
      }
      setDrawerOpen(false);
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Work Experiences"
        subtitle="Kelola riwayat perusahaan dan peran (fulltime, kontrak, magang) dalam bahasa Indonesia & English."
        count={table.total}
        countLabel="perusahaan"
        icon={<SolutionOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('EXPERIENCE', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Perusahaan
            </Button>
          )
        }
        toolbar={
          <>
            <Text type="secondary" className="text-xs">
              Satu perusahaan bisa memiliki beberapa peran/jenjang jabatan.
            </Text>
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari perusahaan atau lokasi..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 260 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<PortfolioExperience>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 860 }}
          pagination={{
            current: table.page,
            pageSize: table.pageSize,
            total: table.total,
            showSizeChanger: true,
            onChange: table.setPagination,
          }}
          columns={[
            { title: '#', dataIndex: 'sortOrder', width: 64 },
            {
              title: 'Perusahaan',
              width: 280,
              render: (_, row) => (
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#FFE066] border border-slate-300 flex items-center justify-center font-extrabold text-xs text-slate-900 shrink-0 overflow-hidden">
                    {row.logoUrl ? (
                      <img
                        src={row.logoUrl}
                        alt={row.companyName}
                        className="w-full h-full object-contain bg-white p-0.5"
                      />
                    ) : (
                      row.shortCode
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{row.companyName}</div>
                    <Text type="secondary" className="text-xs">
                      {row.addressId}
                    </Text>
                  </div>
                </div>
              ),
            },
            {
              title: 'Timeline Role',
              dataIndex: 'roles',
              render: (roles: PortfolioExperience['roles']) => (
                <div className="space-y-1.5">
                  {(roles || []).map((r, i) => (
                    <div key={i} className="flex items-center flex-wrap gap-2 text-xs">
                      <Tag color={r.isOngoing ? 'green' : 'default'} style={{ margin: 0 }}>
                        {r.positionId}
                      </Tag>
                      <span className="font-medium text-slate-800">{r.nameId}</span>
                      <Text type="secondary" className="text-xs">
                        ({r.startAt} – {r.isOngoing ? 'Sekarang' : r.endAt})
                      </Text>
                    </div>
                  ))}
                </div>
              ),
            },
            {
              title: 'Status',
              dataIndex: 'isActive',
              width: 95,
              render: (val: boolean) => (
                <Tag color={val ? 'green' : 'default'}>{val ? 'Aktif' : 'Nonaktif'}</Tag>
              ),
            },
            {
              title: 'Aksi',
              width: 110,
              fixed: 'right',
              render: (_, row) => (
                <Space>
                  {can('EXPERIENCE', 'UPDATE') && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(row)} />
                  )}
                  {can('EXPERIENCE', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus pengalaman kerja ini?"
                      onConfirm={async () => {
                        await cmsApi.experiences.remove(row.id);
                        message.success('Pengalaman kerja dihapus');
                        table.reload();
                      }}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} />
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
        title={editing ? `Edit Pengalaman: ${editing.companyName}` : 'Tambah Pengalaman Kerja'}
        onClose={() => setDrawerOpen(false)}
        width={900}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Pengalaman Kerja
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Periksa kembali kolom wajib perusahaan dan daftar role.')
          }
        >
          <Row gutter={12}>
            <Col xs={16}>
              <Form.Item label="Nama Perusahaan" name="companyName" rules={[{ required: true }]}>
                <Input placeholder="PT VANZ INOVATIF TEKNOLOGI" />
              </Form.Item>
            </Col>
            <Col xs={8}>
              <Form.Item label="Short Code Badge" name="shortCode" rules={[{ required: true }]}>
                <Input placeholder="VANZ" maxLength={12} />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="Foto / Logo Perusahaan (Upload atau URL — Opsional)"
                name="logoUrl"
              >
                <ImageUploadField
                  folder="companies"
                  placeholder="Upload logo/foto perusahaan atau tempel URL"
                />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Lokasi / Alamat (ID)" name="addressId" rules={[{ required: true }]}>
                <Input placeholder="Jakarta, Indonesia" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Location / Address (EN)" name="addressEn" rules={[{ required: true }]}>
                <Input placeholder="Jakarta, Indonesia" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Urutan Tampil" name="sortOrder">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Status Aktif" name="isActive" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Daftar Role di Perusahaan Ini</Divider>

          <Form.List name="roles">
            {(fields, { add, remove }) => (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <Card
                    key={field.key}
                    size="small"
                    className="bg-slate-50 border border-slate-200"
                    title={<span className="font-bold">Role #{index + 1}</span>}
                    extra={
                      fields.length > 1 && (
                        <Button
                          size="small"
                          danger
                          icon={<MinusCircleOutlined />}
                          onClick={() => remove(field.name)}
                        >
                          Hapus Role
                        </Button>
                      )
                    }
                  >
                    <Row gutter={12} className="mb-3">
                      <Col xs={8}>
                        <Form.Item
                          label="Tahun Mulai"
                          name={[field.name, 'startAt']}
                          rules={[{ required: true }]}
                          style={{ marginBottom: 0 }}
                        >
                          <InputNumber min={2000} max={2100} style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col xs={8}>
                        <Form.Item
                          label="Tahun Selesai"
                          name={[field.name, 'endAt']}
                          rules={[{ required: true }]}
                          style={{ marginBottom: 0 }}
                        >
                          <InputNumber min={2000} max={2100} style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col xs={8}>
                        <Form.Item
                          label="Masih Berjalan?"
                          name={[field.name, 'isOngoing']}
                          valuePropName="checked"
                          style={{ marginBottom: 0 }}
                        >
                          <Switch />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={[12, 12]}>
                      <Col xs={24} md={12}>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <Tag color="red" className="mb-2" style={{ fontWeight: 700 }}>
                            ID • INDONESIA
                          </Tag>
                          <Form.Item
                            label="Badge Tipe (ID)"
                            name={[field.name, 'positionId']}
                            rules={[{ required: true }]}
                          >
                            <Input placeholder="FULLTIME / MAGANG" />
                          </Form.Item>
                          <Form.Item
                            label="Judul Role (ID)"
                            name={[field.name, 'nameId']}
                            rules={[{ required: true }]}
                          >
                            <Input placeholder="FULLTIME — SOFTWARE DEVELOPER" />
                          </Form.Item>
                          <Form.Item
                            label="Deskripsi (ID)"
                            name={[field.name, 'descriptionId']}
                            rules={[{ required: true }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Input.TextArea rows={3} />
                          </Form.Item>
                        </div>
                      </Col>

                      <Col xs={24} md={12}>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <Tag color="blue" className="mb-2" style={{ fontWeight: 700 }}>
                            EN • ENGLISH
                          </Tag>
                          <Form.Item
                            label="Type Badge (EN)"
                            name={[field.name, 'positionEn']}
                            rules={[{ required: true }]}
                          >
                            <Input placeholder="FULLTIME / INTERNSHIP" />
                          </Form.Item>
                          <Form.Item
                            label="Role Title (EN)"
                            name={[field.name, 'nameEn']}
                            rules={[{ required: true }]}
                          >
                            <Input placeholder="FULLTIME — SOFTWARE DEVELOPER" />
                          </Form.Item>
                          <Form.Item
                            label="Description (EN)"
                            name={[field.name, 'descriptionEn']}
                            rules={[{ required: true }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Input.TextArea rows={3} />
                          </Form.Item>
                        </div>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button
                  type="dashed"
                  onClick={() => add({ startAt: 2026, endAt: 2027, isOngoing: false })}
                  block
                  icon={<PlusOutlined />}
                >
                  Tambah Role Baru
                </Button>
              </div>
            )}
          </Form.List>
        </Form>
      </Drawer>
    </div>
  );
};
