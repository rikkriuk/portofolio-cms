import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  LinkOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  AutoComplete,
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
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
import type { PortfolioCertificate } from '../types';

const { Text } = Typography;

const BG_HEX_MAP: Record<string, string> = {
  'bg-[#FFF59D]': '#FFF59D',
  'bg-[#FFE066]': '#FFE066',
  'bg-[#B2F2BB]': '#B2F2BB',
  'bg-[#A5D8FF]': '#A5D8FF',
  'bg-[#E9D8FD]': '#E9D8FD',
  'bg-[#FFD6A5]': '#FFD6A5',
  'bg-white': '#FFFFFF',
};

const isImageUrl = (url?: string | null) =>
  Boolean(
    url &&
      (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url) ||
        url.includes('/storage/v1/object/public/')),
  );

export const CertificatesPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<PortfolioCertificate, { category?: string }>(
    cmsApi.certificates.list,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioCertificate | null>(null);
  const [previewCert, setPreviewCert] = useState<PortfolioCertificate | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const openDrawer = (item?: PortfolioCertificate) => {
    setEditing(item ?? null);
    form.resetFields();
    form.setFieldsValue(
      item ?? {
        category: 'REACT',
        bg: 'bg-[#FFF59D]',
        sortOrder: table.total + 1,
        isActive: true,
      },
    );
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const normalizedCategory = Array.isArray(values.category)
        ? String(values.category[0] ?? '').trim()
        : String(values.category ?? '').trim();
      const resolvedPreviewUrl = await resolvePendingUpload(
        values.previewEmbedUrl?.trim() || null,
      );
      const payload = {
        ...values,
        category: normalizedCategory,
        previewEmbedUrl: resolvedPreviewUrl || null,
        sortOrder: values.sortOrder ?? 0,
        isActive: values.isActive ?? true,
      };
      if (editing) {
        await cmsApi.certificates.update(editing.id, payload);
        message.success('Sertifikat diperbarui');
      } else {
        await cmsApi.certificates.create(payload);
        message.success('Sertifikat ditambahkan');
      }
      setDrawerOpen(false);
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan sertifikat');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Certificates & Credentials"
        subtitle="Kelola daftar sertifikat resmi, warna kartu Neo-Brutal, tautan verifikasi, dan unggah gambar sertifikat."
        count={table.total}
        countLabel="sertifikat"
        icon={<SafetyCertificateOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('CERTIFICATE', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Sertifikat
            </Button>
          )
        }
        toolbar={
          <>
            <Segmented
              value={table.filters.category ?? 'ALL'}
              onChange={(val) =>
                table.setFilter('category', val === 'ALL' ? undefined : String(val))
              }
              options={[
                { label: 'Semua', value: 'ALL' },
                { label: 'REACT', value: 'REACT' },
                { label: 'FULLSTACK', value: 'FULLSTACK' },
                { label: 'WEB', value: 'WEB' },
                { label: 'CLOUD & AI', value: 'CLOUD & AI' },
              ]}
            />
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari nama, penerbit, atau ID..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 260 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<PortfolioCertificate>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 940 }}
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
              title: 'Sertifikat',
              width: 320,
              render: (_, row) => (
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg border border-slate-300 shrink-0"
                    style={{ background: BG_HEX_MAP[row.bg] || '#FFFFFF' }}
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{row.name}</div>
                    <Text type="secondary" className="text-xs block truncate">
                      {row.issuer} • ID: {row.credentialId}
                    </Text>
                  </div>
                </div>
              ),
            },
            {
              title: 'Kategori',
              dataIndex: 'category',
              width: 140,
              render: (cat: string) => <Tag color="geekblue">{cat}</Tag>,
            },
            {
              title: 'Kredensial & Preview',
              width: 210,
              render: (_, row) => (
                <Space size={6}>
                  <Tooltip title="Buka halaman verifikasi">
                    <Button size="small" icon={<LinkOutlined />} href={row.url} target="_blank">
                      Link
                    </Button>
                  </Tooltip>
                  {row.previewEmbedUrl && (
                    <Button
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => setPreviewCert(row)}
                    >
                      {isImageUrl(row.previewEmbedUrl) ? 'Gambar' : 'Embed'}
                    </Button>
                  )}
                </Space>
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
                  {can('CERTIFICATE', 'UPDATE') && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(row)} />
                  )}
                  {can('CERTIFICATE', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus sertifikat ini?"
                      onConfirm={async () => {
                        await cmsApi.certificates.remove(row.id);
                        message.success('Sertifikat dihapus');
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
        title={editing ? `Edit: ${editing.name}` : 'Tambah Sertifikat'}
        onClose={() => setDrawerOpen(false)}
        width={680}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Sertifikat
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Periksa kembali kolom wajib pada form sertifikat.')
          }
        >
          <Row gutter={12}>
            <Col xs={24}>
              <Form.Item label="Nama Sertifikat" name="name" rules={[{ required: true }]}>
                <Input placeholder="Menjadi React Web Developer Expert" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Penerbit (Issuer)" name="issuer" rules={[{ required: true }]}>
                <Input placeholder="Dicoding Indonesia" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Kategori" name="category" rules={[{ required: true }]}>
                <AutoComplete
                  placeholder="Pilih atau ketik kategori (mis. REACT, WEB)"
                  filterOption={(input, option) =>
                    String(option?.value ?? '')
                      .toUpperCase()
                      .includes(input.toUpperCase())
                  }
                  options={[
                    { label: 'WEB', value: 'WEB' },
                    { label: 'JS', value: 'JS' },
                    { label: 'FRONTEND', value: 'FRONTEND' },
                    { label: 'REACT', value: 'REACT' },
                    { label: 'REACT EXPERT', value: 'REACT EXPERT' },
                    { label: 'FULLSTACK', value: 'FULLSTACK' },
                    { label: 'AI', value: 'AI' },
                    { label: 'CLOUD & AI', value: 'CLOUD & AI' },
                    { label: 'DATA', value: 'DATA' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Credential ID" name="credentialId" rules={[{ required: true }]}>
                <Input placeholder="81P2KNL1QXOY" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item label="Warna Kartu" name="bg">
                <Select
                  options={[
                    { label: 'Kuning (#FFF59D)', value: 'bg-[#FFF59D]' },
                    { label: 'Kuning Cerah (#FFE066)', value: 'bg-[#FFE066]' },
                    { label: 'Mint (#B2F2BB)', value: 'bg-[#B2F2BB]' },
                    { label: 'Biru (#A5D8FF)', value: 'bg-[#A5D8FF]' },
                    { label: 'Lavender (#E9D8FD)', value: 'bg-[#E9D8FD]' },
                    { label: 'Peach (#FFD6A5)', value: 'bg-[#FFD6A5]' },
                    { label: 'Putih', value: 'bg-white' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item label="URL Verifikasi Sertifikat" name="url" rules={[{ required: true }]}>
                <Input placeholder="https://www.dicoding.com/certificates/..." />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="Preview Sertifikat (Upload Gambar atau Link Google Drive Embed)"
                name="previewEmbedUrl"
              >
                <ImageUploadField
                  folder="certificates"
                  placeholder="Upload gambar sertifikat atau tempel URL Google Drive /preview"
                />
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
        </Form>
      </Drawer>

      <Modal
        open={Boolean(previewCert)}
        title={previewCert?.name}
        onCancel={() => setPreviewCert(null)}
        footer={
          previewCert && (
            <Button type="primary" href={previewCert.url} target="_blank">
              Buka Halaman Asli
            </Button>
          )
        }
        width={760}
      >
        {previewCert?.previewEmbedUrl &&
          (isImageUrl(previewCert.previewEmbedUrl) ? (
            <div className="flex justify-center">
              <Image src={previewCert.previewEmbedUrl} alt={previewCert.name} />
            </div>
          ) : (
            <iframe
              src={previewCert.previewEmbedUrl}
              title={previewCert.name}
              className="w-full h-[460px] border border-slate-200 rounded-lg"
            />
          ))}
      </Modal>
    </div>
  );
};
