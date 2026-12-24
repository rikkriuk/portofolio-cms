import {
  ArrowRightOutlined,
  BookOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  CodeOutlined,
  EditOutlined,
  ExportOutlined,
  GlobalOutlined,
  MailOutlined,
  ProjectOutlined,
  SafetyCertificateOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Card, Col, List, Row, Space, Tag, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { cmsApi } from '../services/api';
import type { ContactInquiry, ContactStatus, DashboardStats } from '../types';

const { Title, Text } = Typography;

const PORTFOLIO_WEB_URL =
  import.meta.env.VITE_PORTFOLIO_WEB_URL || 'http://localhost:5173';

const STATUS_BADGE: Record<ContactStatus, { color: string; label: string }> = {
  NEW: { color: 'gold', label: 'BARU' },
  READ: { color: 'blue', label: 'DIBACA' },
  REPLIED: { color: 'green', label: 'DIBALAS' },
  ARCHIVED: { color: 'default', label: 'ARSIP' },
};

export const DashboardPage = () => {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentContacts, setRecentContacts] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [statsRes, contactsRes] = await Promise.all([
          cmsApi.dashboard.stats(),
          can('CONTACT', 'LIST')
            ? cmsApi.contacts.list({ limit: 5, offset: 0 })
            : Promise.resolve({ items: [], total: 0, limit: 5, offset: 0 }),
        ]);
        if (!active) return;
        setStats(statsRes);
        setRecentContacts(contactsRes.items);
      } catch (err) {
        if (active) {
          message.error(err instanceof Error ? err.message : 'Gagal memuat ringkasan');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [can]);

  const metricCards = [
    {
      title: 'Pesan Masuk',
      value: stats?.totalContacts ?? 0,
      hint: `${stats?.newContacts ?? 0} pesan belum dibaca`,
      icon: <MailOutlined />,
      to: '/contacts',
      iconBg: 'bg-indigo-50 text-indigo-600',
      visible: can('CONTACT', 'LIST'),
    },
    {
      title: 'Proyek Portofolio',
      value: stats?.projects ?? 0,
      hint: 'Fullstack, Frontend & Backend',
      icon: <ProjectOutlined />,
      to: '/projects',
      iconBg: 'bg-teal-50 text-teal-600',
      visible: can('PROJECT', 'LIST'),
    },
    {
      title: 'Skills & Tools',
      value: (stats?.techSkills ?? 0) + (stats?.toolSkills ?? 0) + (stats?.softSkills ?? 0),
      hint: `${stats?.techSkills ?? 0} tech • ${stats?.toolSkills ?? 0} tools • ${stats?.softSkills ?? 0} soft`,
      icon: <CodeOutlined />,
      to: '/skills',
      iconBg: 'bg-amber-50 text-amber-600',
      visible: can('SKILL', 'LIST'),
    },
    {
      title: 'Pengalaman Kerja',
      value: stats?.experiences ?? 0,
      hint: 'Perusahaan & riwayat peran',
      icon: <SolutionOutlined />,
      to: '/experiences',
      iconBg: 'bg-sky-50 text-sky-600',
      visible: can('EXPERIENCE', 'LIST'),
    },
    {
      title: 'Pendidikan & Bootcamp',
      value: stats?.educations ?? 0,
      hint: 'Akademik & pelatihan intensif',
      icon: <BookOutlined />,
      to: '/educations',
      iconBg: 'bg-purple-50 text-purple-600',
      visible: can('EDUCATION', 'LIST'),
    },
    {
      title: 'Sertifikat Kredensial',
      value: stats?.certificates ?? 0,
      hint: 'Tautan verifikasi & preview',
      icon: <SafetyCertificateOutlined />,
      to: '/certificates',
      iconBg: 'bg-emerald-50 text-emerald-600',
      visible: can('CERTIFICATE', 'LIST'),
    },
  ].filter((c) => c.visible);

  return (
    <div className="space-y-6">
      {/* Welcome Banner & Quick Actions */}
      <div className="rounded-2xl bg-linear-to-r from-[#0F172A] via-[#1E293B] to-[#312E81] text-white p-6 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono-cms text-indigo-200 bg-white/10 px-2.5 py-1 rounded-full">
            <span>CMS STUDIO</span>
            <span>•</span>
            <span>BILINGUAL ID / EN READY</span>
          </div>
          <Title level={3} style={{ color: '#FFFFFF', margin: '4px 0 0' }}>
            Halo, {user?.firstName || user?.username || 'Admin'}
          </Title>
          <Text style={{ color: 'rgba(226, 232, 240, 0.85)' }} className="block max-w-2xl text-sm">
            Kelola copywriting Hero, unggah foto & thumbnail ke Supabase Storage, dan pantau pesan pengunjung portofolio Anda.
          </Text>
        </div>

        <Space wrap>
          {can('SITE_PROFILE', 'DETAIL') && (
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => navigate('/profile')}
            >
              Edit Hero & Foto
            </Button>
          )}
          {can('PROJECT', 'LIST') && (
            <Button
              ghost
              style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.35)' }}
              icon={<ProjectOutlined />}
              onClick={() => navigate('/projects')}
            >
              Kelola Project
            </Button>
          )}
          <Button
            href={PORTFOLIO_WEB_URL}
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#FFE066',
              borderColor: '#FFE066',
              color: '#0F172A',
              fontWeight: 700,
            }}
            icon={<ExportOutlined />}
          >
            Lihat Web Live
          </Button>
        </Space>
      </div>

      {/* Stat Cards Grid */}
      <Row gutter={[16, 16]}>
        {metricCards.map((card) => (
          <Col xs={24} sm={12} lg={8} key={card.title}>
            <Link to={card.to} className="block h-full">
              <Card loading={loading} className="cms-card cms-card-hover h-full">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <Text className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {card.title}
                    </Text>
                    <div className="text-3xl font-extrabold text-slate-900 leading-tight">
                      {card.value}
                    </div>
                    <Text className="text-xs text-slate-500 block">{card.hint}</Text>
                  </div>
                  <div className="flex flex-col items-end justify-between h-full gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${card.iconBg}`}
                    >
                      {card.icon}
                    </div>
                    <ArrowRightOutlined className="text-slate-400 text-xs" />
                  </div>
                </div>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>

      {/* Bottom Overview Grid */}
      <Row gutter={[16, 16]}>
        {can('CONTACT', 'LIST') && (
          <Col xs={24} lg={15}>
            <Card
              className="cms-card h-full"
              title={<span className="font-bold">Pesan Masuk Terbaru</span>}
              extra={
                <Link to="/contacts" className="text-indigo-600 font-semibold text-sm">
                  Buka Inbox <ArrowRightOutlined />
                </Link>
              }
            >
              <List
                loading={loading}
                dataSource={recentContacts}
                locale={{ emptyText: 'Belum ada pesan kontak yang masuk.' }}
                renderItem={(item) => {
                  const statusCfg = STATUS_BADGE[item.status] || {
                    color: 'default',
                    label: item.status,
                  };
                  return (
                    <List.Item
                      className="cursor-pointer hover:bg-slate-50 rounded-lg px-2 transition-colors"
                      onClick={() => navigate('/contacts')}
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar style={{ background: '#EEF2FF', color: '#4F46E5', fontWeight: 700 }}>
                            {item.name?.[0]?.toUpperCase() || '?'}
                          </Avatar>
                        }
                        title={
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900">
                              {item.name}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                ({item.email})
                              </span>
                            </span>
                            <Tag color={statusCfg.color} style={{ margin: 0 }}>
                              {statusCfg.label}
                            </Tag>
                          </div>
                        }
                        description={
                          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                            <span className="truncate max-w-md">
                              {item.description || 'Tanpa deskripsi tambahan'}
                            </span>
                            <span className="shrink-0">
                              {new Date(item.createdAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            </Card>
          </Col>
        )}

        <Col xs={24} lg={can('CONTACT', 'LIST') ? 9 : 24}>
          <Card
            className="cms-card h-full"
            title={<span className="font-bold">Akses Cepat & Panduan CMS</span>}
          >
            <div className="space-y-3.5 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <GlobalOutlined className="text-indigo-600 text-base mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Konten Bilingual (ID & EN)</div>
                  <Text type="secondary" className="text-xs">
                    Semua form mendukung bahasa Indonesia dan English agar toggle bahasa di website tetap selaras.
                  </Text>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <CloudUploadOutlined className="text-emerald-600 text-base mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Upload Foto ke Supabase</div>
                  <Text type="secondary" className="text-xs">
                    Foto profil, thumbnail project, icon skill, dan sertifikat dapat diunggah langsung ke bucket Supabase.
                  </Text>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <CheckCircleOutlined className="text-amber-600 text-base mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Urutan & Status Aktif</div>
                  <Text type="secondary" className="text-xs">
                    Gunakan kolom Urutan untuk mengatur posisi tampil di website, atau matikan status Aktif untuk menyembunyikan item sementara.
                  </Text>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
