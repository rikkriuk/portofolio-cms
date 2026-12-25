import {
  CodeOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  PlusOutlined,
  ProjectOutlined,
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
  Tabs,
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
import type { PortfolioProject, ProjectCategory } from '../types';

const { Text } = Typography;

const CATEGORY_COLORS: Record<ProjectCategory, string> = {
  fullstack: 'gold',
  frontend: 'purple',
  backend: 'blue',
};

const BG_SWATCH_MAP: Record<string, string> = {
  'bg-[#FFE066]': '#FFE066',
  'bg-[#B2F2BB]': '#B2F2BB',
  'bg-[#A5D8FF]': '#A5D8FF',
  'bg-[#E9D8FD]': '#E9D8FD',
  'bg-[#FF90E8]': '#FF90E8',
  'bg-white': '#FFFFFF',
};

const linesToArray = (raw?: string): string[] =>
  (raw || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const arrayToLines = (arr?: string[]): string => (arr || []).join('\n');

export const ProjectsPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<PortfolioProject, { category?: string }>(cmsApi.projects.list);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const openDrawer = (item?: PortfolioProject) => {
    setEditing(item ?? null);
    form.resetFields();
    if (item) {
      form.setFieldsValue({
        ...item,
        highlightsIdText: arrayToLines(item.highlightsId),
        highlightsEnText: arrayToLines(item.highlightsEn),
      });
    } else {
      form.setFieldsValue({
        category: (table.filters.category as ProjectCategory) || 'fullstack',
        year: '2026',
        bgColor: 'bg-[#FFE066]',
        rotate: 'md:-rotate-1',
        colSpan: 'md:col-span-6',
        artStyle: 'generic',
        stack: ['TypeScript', 'React', 'NestJS'],
        sortOrder: table.total + 1,
        isActive: true,
      });
    }
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const { highlightsIdText, highlightsEnText, ...rest } = values;
      const resolvedThumbnailUrl = await resolvePendingUpload(
        rest.thumbnailUrl?.trim() || null,
      );
      const payload = {
        ...rest,
        stack: rest.stack ?? [],
        highlightsId: linesToArray(highlightsIdText),
        highlightsEn: linesToArray(highlightsEnText),
        thumbnailUrl: resolvedThumbnailUrl || null,
        liveUrl: rest.liveUrl?.trim() || null,
        repoUrl: rest.repoUrl?.trim() || null,
        totalUsers: rest.totalUsers?.trim() || null,
        sortOrder: rest.sortOrder ?? 0,
        isActive: rest.isActive ?? true,
      };

      if (editing) {
        await cmsApi.projects.update(editing.id, payload);
        message.success('Project diperbarui');
      } else {
        await cmsApi.projects.create(payload);
        message.success('Project ditambahkan');
      }
      setDrawerOpen(false);
      if (table.filters.category && table.filters.category !== rest.category) {
        table.setFilter('category', String(rest.category));
      } else {
        await table.reload();
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Portfolio Projects"
        subtitle="Atur karya unggulan, thumbnail, tech stack, serta deskripsi & highlights bilingual (ID & EN)."
        count={table.total}
        countLabel="project"
        icon={<ProjectOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('PROJECT', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Project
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
                { label: 'Fullstack', value: 'fullstack' },
                { label: 'Frontend', value: 'frontend' },
                { label: 'Backend', value: 'backend' },
              ]}
            />
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari judul, slug, atau deskripsi..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 260 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<PortfolioProject>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 980 }}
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
              title: 'Project',
              width: 300,
              render: (_, row) => {
                const hex = BG_SWATCH_MAP[row.bgColor] || '#F1F5F9';
                return (
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-10 rounded-lg border border-slate-300 shrink-0 overflow-hidden flex items-center justify-center text-[10px] font-mono-cms font-bold text-slate-700"
                      style={{ background: hex }}
                    >
                      {row.thumbnailUrl ? (
                        <img
                          src={row.thumbnailUrl}
                          alt={row.titleId}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        'ART'
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{row.titleId}</div>
                      <Text type="secondary" className="text-xs block truncate">
                        {row.slug} • {row.year}
                      </Text>
                    </div>
                  </div>
                );
              },
            },
            {
              title: 'Kategori',
              dataIndex: 'category',
              width: 120,
              render: (cat: ProjectCategory) => (
                <Tag color={CATEGORY_COLORS[cat] || 'default'}>{cat.toUpperCase()}</Tag>
              ),
            },
            {
              title: 'Total User',
              dataIndex: 'totalUsers',
              width: 120,
              render: (val: string | null) =>
                val ? (
                  <Tag color="green">{val}</Tag>
                ) : (
                  <Text type="secondary" className="text-xs">
                    -
                  </Text>
                ),
            },
            {
              title: 'Tech Stack',
              dataIndex: 'stack',
              render: (stack: string[]) => (
                <Space size={[4, 4]} wrap>
                  {(stack || []).slice(0, 4).map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                  ))}
                  {(stack || []).length > 4 && <Tag>+{stack.length - 4}</Tag>}
                </Space>
              ),
            },
            {
              title: 'Tautan',
              width: 120,
              render: (_, row) => (
                <Space size={4}>
                  {row.liveUrl && (
                    <Tooltip title="Buka Live Demo">
                      <Button size="small" icon={<ExportOutlined />} href={row.liveUrl} target="_blank" />
                    </Tooltip>
                  )}
                  {row.repoUrl && (
                    <Tooltip title="Buka Repository">
                      <Button size="small" icon={<CodeOutlined />} href={row.repoUrl} target="_blank" />
                    </Tooltip>
                  )}
                  {!row.liveUrl && !row.repoUrl && (
                    <Text type="secondary" className="text-xs">
                      -
                    </Text>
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
                  {can('PROJECT', 'UPDATE') && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(row)} />
                  )}
                  {can('PROJECT', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus project ini?"
                      onConfirm={async () => {
                        await cmsApi.projects.remove(row.id);
                        message.success('Project dihapus');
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
        title={editing ? `Edit Project: ${editing.titleId}` : 'Tambah Project Baru'}
        onClose={() => setDrawerOpen(false)}
        width={880}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Project
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={() =>
            message.error('Masih ada kolom wajib yang kosong. Periksa semua tab form.')
          }
        >
          <Tabs
            items={[
              {
                key: 'bilingual',
                label: 'Konten Bilingual (ID vs EN)',
                forceRender: true,
                children: (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      <div className="cms-locale-col">
                        <Tag color="red" className="mb-3" style={{ fontWeight: 700 }}>
                          ID • BAHASA INDONESIA
                        </Tag>
                        <Form.Item
                          label="Judul Project (ID)"
                          name="titleId"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          label="Label Badge (ID)"
                          name="badgeLabelId"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input placeholder="FULLSTACK • ENTERPRISE" />
                        </Form.Item>
                        <Form.Item
                          label="Deskripsi Singkat (ID)"
                          name="descriptionId"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input.TextArea rows={3} />
                        </Form.Item>
                        <Form.Item
                          label="Poin Highlights (ID — 1 poin per baris)"
                          name="highlightsIdText"
                          style={{ marginBottom: 0 }}
                        >
                          <Input.TextArea rows={4} placeholder="Poin 1&#10;Poin 2" />
                        </Form.Item>
                      </div>
                    </Col>

                    <Col xs={24} lg={12}>
                      <div className="cms-locale-col">
                        <Tag color="blue" className="mb-3" style={{ fontWeight: 700 }}>
                          EN • ENGLISH
                        </Tag>
                        <Form.Item
                          label="Project Title (EN)"
                          name="titleEn"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          label="Badge Label (EN)"
                          name="badgeLabelEn"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input placeholder="FULLSTACK • ENTERPRISE" />
                        </Form.Item>
                        <Form.Item
                          label="Short Description (EN)"
                          name="descriptionEn"
                          rules={[{ required: true, message: 'Wajib diisi' }]}
                        >
                          <Input.TextArea rows={3} />
                        </Form.Item>
                        <Form.Item
                          label="Highlights (EN — 1 bullet per line)"
                          name="highlightsEnText"
                          style={{ marginBottom: 0 }}
                        >
                          <Input.TextArea rows={4} placeholder="Point 1&#10;Point 2" />
                        </Form.Item>
                      </div>
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'general',
                label: 'Pengaturan, Stack & Thumbnail',
                forceRender: true,
                children: (
                  <Row gutter={12}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Slug Unik"
                        name="slug"
                        rules={[{ required: true, message: 'Slug wajib diisi' }]}
                      >
                        <Input placeholder="honda-orico" />
                      </Form.Item>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Form.Item label="Kategori" name="category" rules={[{ required: true }]}>
                        <Select
                          options={[
                            { label: 'Fullstack', value: 'fullstack' },
                            { label: 'Frontend', value: 'frontend' },
                            { label: 'Backend', value: 'backend' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Form.Item label="Tahun" name="year" rules={[{ required: true }]}>
                        <Input placeholder="2025–2026" />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={8}>
                      <Form.Item label="Warna Card" name="bgColor">
                        <Select
                          options={[
                            { label: 'Kuning (#FFE066)', value: 'bg-[#FFE066]' },
                            { label: 'Mint (#B2F2BB)', value: 'bg-[#B2F2BB]' },
                            { label: 'Biru (#A5D8FF)', value: 'bg-[#A5D8FF]' },
                            { label: 'Lavender (#E9D8FD)', value: 'bg-[#E9D8FD]' },
                            { label: 'Pink (#FF90E8)', value: 'bg-[#FF90E8]' },
                            { label: 'Putih', value: 'bg-white' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={12} sm={8}>
                      <Form.Item label="Lebar Grid Bento" name="colSpan">
                        <Select
                          options={[
                            { label: 'Lebar 7/12', value: 'md:col-span-7' },
                            { label: 'Lebar 6/12', value: 'md:col-span-6' },
                            { label: 'Lebar 5/12', value: 'md:col-span-5' },
                            { label: 'Full 12/12', value: 'md:col-span-12' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={12} sm={8}>
                      <Form.Item label="Rotasi Card" name="rotate">
                        <Select
                          options={[
                            { label: 'Miring Kiri (-1)', value: 'md:-rotate-1' },
                            { label: 'Miring Kanan (+1)', value: 'md:rotate-1' },
                            { label: 'Lurus (0)', value: 'md:rotate-0' },
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Form.Item label="Ilustrasi Bawaan (jika tanpa thumbnail)" name="artStyle">
                        <Select
                          options={[
                            { label: 'Honda Orico (Car + Speed)', value: 'honda-orico' },
                            { label: 'Ojire Anyware (Enterprise UI)', value: 'ojire-anyware' },
                            { label: 'MCU App (API & DB)', value: 'mcu-app' },
                            { label: 'Shared Libs (Components)', value: 'shared-libs' },
                            { label: 'Generic Neo-Brutal', value: 'generic' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Tech Stack Tags" name="stack">
                        <Select mode="tags" tokenSeparators={[',']} placeholder="React, NestJS..." />
                      </Form.Item>
                    </Col>

                    <Col xs={24}>
                      <Form.Item
                        label="Thumbnail Gambar Project (Opsional, menimpa artwork)"
                        name="thumbnailUrl"
                      >
                        <ImageUploadField
                          folder="projects"
                          placeholder="Upload screenshot project atau tempel URL"
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Form.Item label="Live Demo URL (Opsional)" name="liveUrl">
                        <Input placeholder="https://..." />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Repository URL (Opsional)" name="repoUrl">
                        <Input placeholder="https://github.com/..." />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Total User / Pengguna (Highlight, Opsional)"
                        name="totalUsers"
                      >
                        <Input placeholder="Contoh: 400+ atau 1.000+" maxLength={60} />
                      </Form.Item>
                    </Col>

                    <Col xs={12} sm={6}>
                      <Form.Item label="Urutan Tampil" name="sortOrder">
                        <InputNumber min={0} style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Form.Item label="Status Aktif" name="isActive" valuePropName="checked">
                        <Switch />
                      </Form.Item>
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        </Form>
      </Drawer>
    </div>
  );
};
