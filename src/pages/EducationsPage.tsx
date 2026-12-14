import {
  BookOutlined,
  DeleteOutlined,
  EditOutlined,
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
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useCmsTable } from '../hooks/useCmsTable';
import { cmsApi } from '../services/api';
import type { EducationKind, PortfolioEducation } from '../types';

const { Text } = Typography;

const linesToArray = (raw?: string): string[] =>
  (raw || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const arrayToLines = (arr?: string[]): string => (arr || []).join('\n');

export const EducationsPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<PortfolioEducation, { kind?: string }>(cmsApi.educations.list);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioEducation | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const kindWatch = Form.useWatch('kind', form) as EducationKind | undefined;

  const openDrawer = (item?: PortfolioEducation) => {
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
        kind: (table.filters.kind as EducationKind) || 'BOOTCAMP',
        isOngoing: false,
        cardClass: 'bg-[#B2F2BB] -rotate-2',
        sortOrder: table.total + 1,
        isActive: true,
        tagsId: [],
        tagsEn: [],
      });
    }
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: Record<string, any>) => {
    setSaving(true);
    try {
      const { highlightsIdText, highlightsEnText, ...rest } = values;
      const payload = {
        ...rest,
        tagsId: rest.tagsId ?? [],
        tagsEn: rest.tagsEn ?? [],
        highlightsId: linesToArray(highlightsIdText),
        highlightsEn: linesToArray(highlightsEnText),
        periodLabelId: rest.periodLabelId?.trim() || null,
        periodLabelEn: rest.periodLabelEn?.trim() || null,
        serviceById: rest.serviceById?.trim() || null,
        serviceByEn: rest.serviceByEn?.trim() || null,
        sortOrder: rest.sortOrder ?? 0,
        isActive: rest.isActive ?? true,
        isOngoing: rest.isOngoing ?? false,
      };

      if (editing) {
        await cmsApi.educations.update(editing.id, payload);
        message.success('Data pendidikan diperbarui');
      } else {
        await cmsApi.educations.create(payload);
        message.success('Data pendidikan ditambahkan');
      }
      setDrawerOpen(false);
      if (table.filters.kind && table.filters.kind !== rest.kind) {
        table.setFilter('kind', String(rest.kind));
      } else {
        await table.reload();
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Education & Bootcamps"
        subtitle="Kelola riwayat pendidikan formal dan program pelatihan intensif dalam versi Indonesia & English."
        count={table.total}
        countLabel="item"
        icon={<BookOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        extra={
          can('EDUCATION', 'CREATE') && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
              Tambah Item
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
                { label: 'Pendidikan Formal', value: 'EDUCATION' },
                { label: 'Bootcamp', value: 'BOOTCAMP' },
              ]}
            />
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari institusi atau jurusan..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 250 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<PortfolioEducation>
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
              title: 'Jenis',
              dataIndex: 'kind',
              width: 120,
              render: (kind: EducationKind) => (
                <Tag color={kind === 'EDUCATION' ? 'blue' : 'purple'}>{kind}</Tag>
              ),
            },
            {
              title: 'Institusi & Program',
              width: 300,
              render: (_, row) => (
                <div>
                  <div className="font-semibold text-slate-900">{row.name}</div>
                  <Text type="secondary" className="text-xs block">
                    {row.degreeOrProgramId} • {row.location}
                  </Text>
                </div>
              ),
            },
            {
              title: 'Periode',
              width: 175,
              render: (_, row) =>
                row.kind === 'EDUCATION'
                  ? `${row.startAt ?? ''} – ${row.isOngoing ? 'Sekarang' : row.endAt ?? ''}`
                  : row.periodLabelId || '-',
            },
            {
              title: 'Topik',
              dataIndex: 'tagsId',
              render: (tags: string[]) => (
                <Space size={[4, 4]} wrap>
                  {(tags || []).slice(0, 3).map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                  {(tags || []).length > 3 && <Tag>+{tags.length - 3}</Tag>}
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
                  {can('EDUCATION', 'UPDATE') && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(row)} />
                  )}
                  {can('EDUCATION', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus item ini?"
                      onConfirm={async () => {
                        await cmsApi.educations.remove(row.id);
                        message.success('Item dihapus');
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
        title={editing ? `Edit: ${editing.name}` : 'Tambah Education / Bootcamp'}
        onClose={() => setDrawerOpen(false)}
        width={880}
        destroyOnClose
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>Batal</Button>
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              Simpan Data Pendidikan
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
                          label="Jurusan / Nama Program (ID)"
                          name="degreeOrProgramId"
                          rules={[{ required: true }]}
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          label="Ringkasan (ID)"
                          name="summaryId"
                          rules={[{ required: true }]}
                        >
                          <Input.TextArea rows={3} />
                        </Form.Item>
                        <Form.Item
                          label="Poin Highlights (ID — 1 poin per baris)"
                          name="highlightsIdText"
                        >
                          <Input.TextArea rows={4} />
                        </Form.Item>
                        <Form.Item
                          label="Tags Topik (ID)"
                          name="tagsId"
                          style={{ marginBottom: 0 }}
                        >
                          <Select mode="tags" tokenSeparators={[',']} />
                        </Form.Item>
                      </div>
                    </Col>

                    <Col xs={24} lg={12}>
                      <div className="cms-locale-col">
                        <Tag color="blue" className="mb-3" style={{ fontWeight: 700 }}>
                          EN • ENGLISH
                        </Tag>
                        <Form.Item
                          label="Degree / Program Name (EN)"
                          name="degreeOrProgramEn"
                          rules={[{ required: true }]}
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          label="Summary (EN)"
                          name="summaryEn"
                          rules={[{ required: true }]}
                        >
                          <Input.TextArea rows={3} />
                        </Form.Item>
                        <Form.Item
                          label="Highlights (EN — 1 bullet per line)"
                          name="highlightsEnText"
                        >
                          <Input.TextArea rows={4} />
                        </Form.Item>
                        <Form.Item
                          label="Topic Tags (EN)"
                          name="tagsEn"
                          style={{ marginBottom: 0 }}
                        >
                          <Select mode="tags" tokenSeparators={[',']} />
                        </Form.Item>
                      </div>
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'general',
                label: 'Institusi, Periode & Gaya Kartu',
                forceRender: true,
                children: (
                  <Row gutter={12}>
                    <Col xs={10}>
                      <Form.Item label="Jenis" name="kind" rules={[{ required: true }]}>
                        <Select
                          options={[
                            { label: 'Formal Education', value: 'EDUCATION' },
                            { label: 'Bootcamp / Program', value: 'BOOTCAMP' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={14}>
                      <Form.Item label="Nama Institusi" name="name" rules={[{ required: true }]}>
                        <Input placeholder="UNIVERSITAS SIBER MUHAMMADIYAH / SANBERCODE" />
                      </Form.Item>
                    </Col>

                    {kindWatch === 'EDUCATION' ? (
                      <>
                        <Col xs={8}>
                          <Form.Item label="Tahun Mulai" name="startAt">
                            <InputNumber min={1990} max={2100} style={{ width: '100%' }} />
                          </Form.Item>
                        </Col>
                        <Col xs={8}>
                          <Form.Item label="Tahun Selesai" name="endAt">
                            <InputNumber min={1990} max={2100} style={{ width: '100%' }} />
                          </Form.Item>
                        </Col>
                        <Col xs={8}>
                          <Form.Item label="Sedang Berjalan" name="isOngoing" valuePropName="checked">
                            <Switch />
                          </Form.Item>
                        </Col>
                      </>
                    ) : (
                      <>
                        <Col xs={12}>
                          <Form.Item label="Label Periode (ID)" name="periodLabelId">
                            <Input placeholder="DES 2024 – JAN 2025" />
                          </Form.Item>
                        </Col>
                        <Col xs={12}>
                          <Form.Item label="Period Label (EN)" name="periodLabelEn">
                            <Input placeholder="DEC 2024 – JAN 2025" />
                          </Form.Item>
                        </Col>
                        <Col xs={12}>
                          <Form.Item label="Penyelenggara (ID)" name="serviceById">
                            <Input placeholder="PELATIHAN INTENSIF" />
                          </Form.Item>
                        </Col>
                        <Col xs={12}>
                          <Form.Item label="Organized By (EN)" name="serviceByEn">
                            <Input placeholder="INTENSIVE TRAINING" />
                          </Form.Item>
                        </Col>
                      </>
                    )}

                    <Col xs={12}>
                      <Form.Item label="Lokasi" name="location" rules={[{ required: true }]}>
                        <Input placeholder="Jakarta / Yogyakarta / Indonesia" />
                      </Form.Item>
                    </Col>
                    <Col xs={12}>
                      <Form.Item label="Gaya Kartu (Tailwind)" name="cardClass">
                        <Input placeholder="-rotate-1 atau bg-[#B2F2BB] -rotate-2" />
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
                ),
              },
            ]}
          />
        </Form>
      </Drawer>
    </div>
  );
};
