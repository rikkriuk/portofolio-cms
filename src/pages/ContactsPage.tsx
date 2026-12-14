import {
  DeleteOutlined,
  EyeOutlined,
  MailOutlined,
  SearchOutlined,
  SendOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Drawer,
  Input,
  Popconfirm,
  Segmented,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { useCmsTable } from '../hooks/useCmsTable';
import { cmsApi } from '../services/api';
import type { ContactInquiry, ContactStatus } from '../types';

const { Text } = Typography;

const STATUS_CONFIG: Record<ContactStatus, { color: string; label: string }> = {
  NEW: { color: 'gold', label: 'BARU' },
  READ: { color: 'blue', label: 'DIBACA' },
  REPLIED: { color: 'green', label: 'DIBALAS' },
  ARCHIVED: { color: 'default', label: 'ARSIP' },
};

export const ContactsPage = () => {
  const { can } = useAuth();
  const table = useCmsTable<ContactInquiry, { status?: string }>(cmsApi.contacts.list);
  const [selected, setSelected] = useState<ContactInquiry | null>(null);

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    try {
      await cmsApi.contacts.updateStatus(id, status);
      message.success(`Status diubah menjadi ${STATUS_CONFIG[status].label}`);
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status } : null));
      }
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal memperbarui status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await cmsApi.contacts.remove(id);
      message.success('Pesan dihapus');
      if (selected?.id === id) setSelected(null);
      table.reload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menghapus pesan');
    }
  };

  const openDetail = (record: ContactInquiry) => {
    setSelected(record);
    if (record.status === 'NEW' && can('CONTACT', 'UPDATE')) {
      handleStatusChange(record.id, 'READ');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contact Inbox"
        subtitle="Kelola pesan dan brief proyek yang masuk dari formulir kontak website."
        count={table.total}
        countLabel="pesan"
        icon={<MailOutlined />}
        onRefresh={table.reload}
        loading={table.loading}
        toolbar={
          <>
            <Segmented
              value={table.filters.status ?? 'ALL'}
              onChange={(val) =>
                table.setFilter('status', val === 'ALL' ? undefined : String(val))
              }
              options={[
                { label: 'Semua', value: 'ALL' },
                { label: 'Baru', value: 'NEW' },
                { label: 'Dibaca', value: 'READ' },
                { label: 'Dibalas', value: 'REPLIED' },
                { label: 'Arsip', value: 'ARCHIVED' },
              ]}
            />
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Cari pengirim, email, isi pesan..."
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              style={{ width: 280 }}
            />
          </>
        }
      />

      <Card className="cms-card cms-table-card">
        <Table<ContactInquiry>
          rowKey="id"
          loading={table.loading}
          dataSource={table.items}
          scroll={{ x: 820 }}
          locale={{ emptyText: 'Belum ada pesan kontak yang sesuai filter.' }}
          pagination={{
            current: table.page,
            pageSize: table.pageSize,
            total: table.total,
            showSizeChanger: true,
            onChange: table.setPagination,
          }}
          columns={[
            {
              title: 'Pengirim',
              width: 250,
              render: (_, record) => (
                <div className="flex items-center gap-3">
                  <Avatar
                    style={{
                      background: record.status === 'NEW' ? '#FEF08A' : '#EEF2FF',
                      color: record.status === 'NEW' ? '#854D0E' : '#4F46E5',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {record.name?.[0]?.toUpperCase() || '?'}
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {record.name}
                    </div>
                    <Text type="secondary" className="text-xs block truncate">
                      {record.email}
                    </Text>
                  </div>
                </div>
              ),
            },
            {
              title: 'Isi Pesan',
              dataIndex: 'description',
              ellipsis: true,
              render: (v: string | null) => (
                <Text className="text-slate-600">{v || '(Tanpa pesan tambahan)'}</Text>
              ),
            },
            {
              title: 'Status',
              dataIndex: 'status',
              width: 115,
              render: (s: ContactStatus) => {
                const cfg = STATUS_CONFIG[s];
                return <Tag color={cfg.color}>{cfg.label}</Tag>;
              },
            },
            {
              title: 'Diterima',
              dataIndex: 'createdAt',
              width: 165,
              render: (d: string) => (
                <Text type="secondary" className="text-xs">
                  {new Date(d).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </Text>
              ),
            },
            {
              title: 'Aksi',
              width: 190,
              fixed: 'right',
              render: (_, record) => (
                <Space>
                  <Button
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => openDetail(record)}
                  >
                    Baca
                  </Button>
                  <Tooltip title="Balas lewat Email">
                    <Button
                      size="small"
                      icon={<SendOutlined />}
                      href={`mailto:${record.email}?subject=${encodeURIComponent('Re: Kontak Portofolio Riki Ridwan')}`}
                    />
                  </Tooltip>
                  {can('CONTACT', 'SOFT_DELETE') && (
                    <Popconfirm
                      title="Hapus pesan ini?"
                      okText="Ya, hapus"
                      cancelText="Batal"
                      onConfirm={() => handleDelete(record.id)}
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
        title={selected ? `Pesan dari ${selected.name}` : 'Detail Pesan'}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        width={540}
        footer={
          selected && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="primary"
                icon={<SendOutlined />}
                href={`mailto:${selected.email}?subject=${encodeURIComponent('Re: Pesan Portofolio')}`}
              >
                Balas via Email
              </Button>
              {can('CONTACT', 'UPDATE') && (
                <Space wrap>
                  {(['READ', 'REPLIED', 'ARCHIVED'] as ContactStatus[]).map((st) => (
                    <Button
                      key={st}
                      type={selected.status === st ? 'primary' : 'default'}
                      ghost={selected.status === st}
                      onClick={() => handleStatusChange(selected.id, st)}
                    >
                      {STATUS_CONFIG[st].label}
                    </Button>
                  ))}
                </Space>
              )}
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Nama Pengirim">{selected.name}</Descriptions.Item>
              <Descriptions.Item label="Email">
                <a href={`mailto:${selected.email}`} className="text-indigo-600 underline">
                  {selected.email}
                </a>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={STATUS_CONFIG[selected.status].color}>
                  {STATUS_CONFIG[selected.status].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Waktu Masuk">
                {new Date(selected.createdAt).toLocaleString('id-ID')}
              </Descriptions.Item>
              {selected.ipAddress && (
                <Descriptions.Item label="IP Address">{selected.ipAddress}</Descriptions.Item>
              )}
            </Descriptions>

            <div className="space-y-2">
              <Text strong className="text-xs uppercase tracking-wider text-slate-500">
                Isi Pesan / Brief Proyek
              </Text>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {selected.description || '(Pengirim tidak menulis detail tambahan)'}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
