import {
  CodeOutlined,
  DeleteOutlined,
  EditOutlined,
  PictureOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Segmented,
  Select,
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
import type { PortfolioSkill, SkillKind } from '../types';

const { Text } = Typography;

const isIconKind = (kind?: SkillKind) => kind === 'TECH' || kind === 'TOOL';

export const SkillsPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<PortfolioSkill, { kind?: string }>(cmsApi.skills.list);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioSkill | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const kindWatch = Form.useWatch('kind', form) as SkillKind | undefined;

  const openDrawer = (item?: PortfolioSkill) => {
    setEditing(item ?? null);
    form.resetFields();
    const defaultKind = (table.filters.kind as SkillKind) || 'TECH';
    form.setFieldsValue(
      item ?? {
        kind: defaultKind,
        showInMarquee: defaultKind === 'TECH',
        showInArena: defaultKind === 'TECH',
        isActive: true,
        sortOrder: table.total + 1,
        accentBg: 'bg-[#FFE066]',
        iconKey: 'Users',
      },
    );
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const resolvedIconUrl = await resolvePendingUpload(
        values.iconUrl?.trim() || null,
      );
      const payload = {
        ...values,
        iconUrl: resolvedIconUrl || null,
        sortOrder: values.sortOrder ?? 0,
        isActive: values.isActive ?? true,
        showInMarquee: values.showInMarquee ?? true,
        showInArena: values.showInArena ?? true,
      };
      if (editing) {
        await cmsApi.skills.update(editing.id, payload);
        message.success('Skill diperbarui');
      } else {
        await cmsApi.skills.create(payload);
        message.success('Skill ditambahkan');
      }
      setDrawerOpen(false);
      if (table.filters.kind && table.filters.kind !== values.kind) {
        table.setFilter('kind', String(values.kind));
      } else {
        await table.reload();
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan skill');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Skills & Tech Stack"
        subtitle="Kelola ikon Tech Stack (Arena Physics), Dev Tools, dan daftar Soft Skills bilingual."
        count={table.total}
        countLabel="skill"
        icon={<CodeOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('SKILL', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Skill
            </Button>
          )
        }
        toolbar={
          <>
            <Segmented
              value={table.filters.kind ?? 'ALL'}
              onChange={(val) =>
                table.setFilter('kind', val === 'ALL' ? undefined : String(val))
              }
              options={[
                { label: 'Semua', value: 'ALL' },
                { label: 'Tech Stack', value: 'TECH' },
                { label: 'Tools', value: 'TOOL' },
                { label: 'Soft Skill', value: 'SOFT' },
              ]}
            />
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari nama atau deskripsi skill..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 260 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<PortfolioSkill>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 780 }}
          pagination={{
            current: table.page,
            pageSize: table.pageSize,
            total: table.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '25', '50', '100'],
            showTotal: (t, r) => `${r[0]}-${r[1]} dari ${t} skill`,
            onChange: table.setPagination,
          }}
          columns={[
            { title: '#', dataIndex: 'sortOrder', width: 64 },
            {
              title: 'Skill',
              render: (_, r) => {
                const iconPreview = r.iconUrl;
                return (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
                      {isIconKind(r.kind) && iconPreview ? (
                        <img
                          src={iconPreview}
                          alt={r.name}
                          className="w-6 h-6 object-contain"
                        />
                      ) : (
                        <PictureOutlined className="text-slate-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {isIconKind(r.kind) ? r.name : r.titleId || r.name}
                      </div>
                      <Text type="secondary" className="text-xs">
                        {isIconKind(r.kind)
                          ? r.iconUrl || 'Tanpa icon URL'
                          : r.titleEn || r.name}
                      </Text>
                    </div>
                  </div>
                );
              },
            },
            {
              title: 'Jenis',
              dataIndex: 'kind',
              width: 120,
              render: (k: SkillKind) => (
                <Tag color={k === 'TECH' ? 'blue' : k === 'TOOL' ? 'cyan' : 'purple'}>{k}</Tag>
              ),
            },
            {
              title: 'Penempatan / Gaya',
              width: 190,
              render: (_, r) =>
                r.kind === 'TECH' ? (
                  <Space size={4} wrap>
                    {r.showInMarquee && <Tag color="gold">Marquee</Tag>}
                    {r.showInArena && <Tag color="green">Arena</Tag>}
                  </Space>
                ) : r.kind === 'TOOL' ? (
                  <Space size={4} wrap>
                    <Tag color="cyan">Section Tools</Tag>
                    {r.showInMarquee && <Tag color="gold">Marquee</Tag>}
                  </Space>
                ) : (
                  <Space size={4}>
                    <Tag>{r.iconKey || 'Users'}</Tag>
                  </Space>
                ),
            },
            {
              title: 'Status',
              dataIndex: 'isActive',
              width: 100,
              render: (v: boolean) => (
                <Tag color={v ? 'green' : 'default'}>{v ? 'Aktif' : 'Nonaktif'}</Tag>
              ),
            },
            {
              title: 'Aksi',
              width: 110,
              fixed: 'right',
              render: (_, r) => (
                <Space>
                  {can('SKILL', 'UPDATE') && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(r)} />
                  )}
                  {can('SKILL', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus skill ini?"
                      onConfirm={async () => {
                        await cmsApi.skills.remove(r.id);
                        message.success('Skill dihapus');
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
        title={editing ? `Edit Skill: ${editing.name}` : 'Tambah Skill Baru'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={680}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Skill
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            kind: 'TECH',
            showInMarquee: true,
            showInArena: true,
            isActive: true,
            sortOrder: 1,
          }}
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Periksa kembali kolom wajib pada form skill.')
          }
        >
          <Row gutter={12}>
            <Col xs={12}>
              <Form.Item label="Jenis Skill" name="kind" rules={[{ required: true }]}>
                <Select
                  onChange={(nextKind: SkillKind) => {
                    if (!editing) {
                      if (nextKind === 'TOOL') {
                        form.setFieldsValue({ showInMarquee: false, showInArena: false });
                      } else if (nextKind === 'TECH') {
                        form.setFieldsValue({ showInMarquee: true, showInArena: true });
                      }
                    }
                  }}
                  options={[
                    { label: 'TECH STACK (Arena Physics)', value: 'TECH' },
                    { label: 'DEV TOOL (Section Tools)', value: 'TOOL' },
                    { label: 'SOFT SKILL (Kartu Bilingual)', value: 'SOFT' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                label="Key / Nama Singkat"
                name="name"
                rules={[{ required: true, message: 'Nama wajib diisi' }]}
              >
                <Input placeholder="REACT.JS, VS CODE, atau collaboration" />
              </Form.Item>
            </Col>
          </Row>

          {isIconKind(kindWatch ?? 'TECH') ? (
            <Row gutter={12}>
              <Col xs={24}>
                <Form.Item
                  label="Icon Skill (Upload SVG/PNG/WebP atau URL)"
                  name="iconUrl"
                >
                  <ImageUploadField
                    folder="skills"
                    placeholder="Upload icon SVG/PNG atau tempel URL"
                  />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item label="Tampil di Hero Marquee" name="showInMarquee" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              {(kindWatch ?? 'TECH') === 'TECH' && (
                <Col xs={12}>
                  <Form.Item label="Tampil di Arena Physics" name="showInArena" valuePropName="checked">
                    <Switch />
                  </Form.Item>
                </Col>
              )}
            </Row>
          ) : (
            <div className="space-y-4">
              <Row gutter={12}>
                <Col xs={12}>
                  <Form.Item label="Ikon Kartu" name="iconKey">
                    <Select
                      options={[
                        { label: 'Users (Kolaborasi)', value: 'Users' },
                        { label: 'MessageSquareCode (R&D)', value: 'MessageSquareCode' },
                        { label: 'Workflow (Modular)', value: 'Workflow' },
                        { label: 'ShieldCheck (Keamanan)', value: 'ShieldCheck' },
                        { label: 'Sparkles', value: 'Sparkles' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12}>
                  <Form.Item label="Warna Kotak Ikon" name="accentBg">
                    <Select
                      options={[
                        { label: 'Kuning (#FFE066)', value: 'bg-[#FFE066]' },
                        { label: 'Mint (#B2F2BB)', value: 'bg-[#B2F2BB]' },
                        { label: 'Biru Langit (#A5D8FF)', value: 'bg-[#A5D8FF]' },
                        { label: 'Lavender (#E9D8FD)', value: 'bg-[#E9D8FD]' },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <div className="cms-locale-col">
                    <Tag color="red" className="mb-2" style={{ fontWeight: 700 }}>
                      ID • INDONESIA
                    </Tag>
                    <Form.Item label="Judul (ID)" name="titleId">
                      <Input />
                    </Form.Item>
                    <Form.Item label="Deskripsi (ID)" name="descriptionId" style={{ marginBottom: 0 }}>
                      <Input.TextArea rows={3} />
                    </Form.Item>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="cms-locale-col">
                    <Tag color="blue" className="mb-2" style={{ fontWeight: 700 }}>
                      EN • ENGLISH
                    </Tag>
                    <Form.Item label="Title (EN)" name="titleEn">
                      <Input />
                    </Form.Item>
                    <Form.Item label="Description (EN)" name="descriptionEn" style={{ marginBottom: 0 }}>
                      <Input.TextArea rows={3} />
                    </Form.Item>
                  </div>
                </Col>
              </Row>
            </div>
          )}

          <Row gutter={12} className="mt-4">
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
    </div>
  );
};
