import {
  BarChartOutlined,
  DownloadOutlined,
  EyeOutlined,
  GlobalOutlined,
  MailOutlined,
  AimOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Segmented,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { cmsApi } from '../services/api';
import type {
  AnalyticsBreakdownItem,
  AnalyticsRecentEvent,
  AnalyticsSummaryResponse,
  AnalyticsTopTargetItem,
} from '../types';

const { Title, Text } = Typography;

type RangeDays = 7 | 30 | 90;

const EVENT_TYPE_COLORS: Record<string, string> = {
  PAGE_VIEW: 'blue',
  RESUME_VIEW: 'purple',
  RESUME_DOWNLOAD: 'magenta',
  CONTACT_SUBMIT: 'green',
  PROJECT_CLICK: 'geekblue',
  SOCIAL_CLICK: 'cyan',
  NAV_CLICK: 'default',
  THEME_TOGGLE: 'gold',
  LANG_TOGGLE: 'orange',
  SOUND_TOGGLE: 'lime',
  TOGGLE_3D: 'volcano',
  MENU_TOGGLE: 'default',
  CLICK: 'default',
};

function formatShortDate(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  if (!month || !day) return isoDate;
  return `${day}/${month}`;
}

function formatWibTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

const BreakdownCard = ({
  title,
  items,
  accentColor = '#4F46E5',
}: {
  title: string;
  items: AnalyticsBreakdownItem[];
  accentColor?: string;
}) => {
  const total = useMemo(
    () => items.reduce((acc, item) => acc + item.count, 0),
    [items],
  );

  return (
    <Card
      title={title}
      size="small"
      className="h-full cms-card"
      styles={{ header: { fontWeight: 700, fontSize: 14 } }}
    >
      {items.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Belum ada data"
          className="my-4"
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 truncate max-w-[65%]">
                    {item.label}
                  </span>
                  <span className="font-mono-cms text-slate-500">
                    {item.count.toLocaleString('id-ID')} ({pct}%)
                  </span>
                </div>
                <Progress
                  percent={pct}
                  showInfo={false}
                  size="small"
                  strokeColor={accentColor}
                  trailColor="#F1F5F9"
                />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

export const AnalyticsPage = () => {
  const [days, setDays] = useState<RangeDays>(30);
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async (selectedDays: RangeDays) => {
    setLoading(true);
    try {
      const res = await cmsApi.analytics.summary(selectedDays);
      setData(res);
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : 'Gagal memuat data analytics',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(days);
  }, [days, loadAnalytics]);

  const maxDailyTotal = useMemo(() => {
    if (!data?.dailyTrend?.length) return 1;
    return Math.max(
      1,
      ...data.dailyTrend.map((d) => Math.max(d.views, d.clicks)),
    );
  }, [data]);

  const topTargetColumns: ColumnsType<AnalyticsTopTargetItem> = [
    {
      title: 'Target / Elemen',
      dataIndex: 'target',
      key: 'target',
      render: (value: string) => (
        <span className="font-semibold text-slate-800">{value}</span>
      ),
    },
    {
      title: 'Tipe',
      dataIndex: 'eventType',
      key: 'eventType',
      width: 150,
      render: (type: string) => (
        <Tag color={EVENT_TYPE_COLORS[type] || 'default'} style={{ margin: 0 }}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Klik',
      dataIndex: 'count',
      key: 'count',
      width: 90,
      align: 'right',
      render: (val: number) => (
        <span className="font-mono-cms font-bold text-slate-900">
          {val.toLocaleString('id-ID')}
        </span>
      ),
    },
  ];

  const recentColumns: ColumnsType<AnalyticsRecentEvent> = [
    {
      title: 'Waktu (WIB)',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (val: string) => (
        <span className="font-mono-cms text-xs text-slate-600">
          {formatWibTime(val)}
        </span>
      ),
    },
    {
      title: 'Event',
      dataIndex: 'eventType',
      key: 'eventType',
      width: 150,
      render: (type: string) => (
        <Tag color={EVENT_TYPE_COLORS[type] || 'default'} style={{ margin: 0 }}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Target',
      dataIndex: 'target',
      key: 'target',
      render: (val: string | null) => val || <Text type="secondary">-</Text>,
    },
    {
      title: 'Perangkat',
      key: 'device',
      width: 150,
      render: (_, record) => (
        <span className="text-xs text-slate-600">
          {[record.device, record.browser].filter(Boolean).join(' · ') || '-'}
        </span>
      ),
    },
    {
      title: 'Lokasi / Bahasa',
      key: 'geo',
      width: 190,
      render: (_, record) => {
        const location = [record.city, record.region, record.country]
          .filter(Boolean)
          .join(', ');
        return (
          <Space size={4} wrap>
            {location && (
              <Tag style={{ margin: 0, fontSize: 11 }}>{location}</Tag>
            )}
            {record.lang && (
              <Tag color="blue" style={{ margin: 0, fontSize: 11 }}>
                {record.lang.toUpperCase()}
              </Tag>
            )}
          </Space>
        );
      },
    },
  ];

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Title level={3} style={{ margin: 0 }} className="flex items-center gap-2">
            <BarChartOutlined className="text-indigo-600" />
            <span>Analytics</span>
          </Title>
          <Text type="secondary" className="text-sm">
            Statistik kunjungan, klik menu/proyek, dan aktivitas publik (tanpa melacak /letters).
          </Text>
        </div>

        <Space wrap>
          <Segmented
            value={days}
            onChange={(val) => setDays(val as RangeDays)}
            options={[
              { label: '7 Hari', value: 7 },
              { label: '30 Hari', value: 30 },
              { label: '90 Hari', value: 90 },
            ]}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => loadAnalytics(days)}
            loading={loading}
          >
            Muat Ulang
          </Button>
        </Space>
      </div>

      <Spin spinning={loading && !data}>
        <div className="flex flex-col gap-6">
        <Row gutter={[16, 16]}>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Total Views"
                value={summary?.totalViews ?? 0}
                prefix={<EyeOutlined className="text-indigo-600" />}
              />
            </Card>
          </Col>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Unique Sessions"
                value={summary?.uniqueSessions ?? 0}
                prefix={<TeamOutlined className="text-sky-600" />}
              />
            </Card>
          </Col>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Total Clicks"
                value={summary?.totalClicks ?? 0}
                prefix={<AimOutlined className="text-amber-600" />}
              />
            </Card>
          </Col>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="CV Views"
                value={summary?.resumeViews ?? 0}
                prefix={<GlobalOutlined className="text-purple-600" />}
              />
            </Card>
          </Col>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="CV Downloads"
                value={summary?.resumeDownloads ?? 0}
                prefix={<DownloadOutlined className="text-pink-600" />}
              />
            </Card>
          </Col>
          <Col xs={12} md={8} xl={4}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Contact Submits"
                value={summary?.contactSubmits ?? 0}
                prefix={<MailOutlined className="text-emerald-600" />}
              />
            </Card>
          </Col>
        </Row>

        <Card
          title={`Tren Harian (${days} Hari Terakhir)`}
          className="cms-card"
          extra={
            <Space size={16} className="text-xs">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-indigo-600" />
                Views
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-amber-400" />
                Clicks
              </span>
            </Space>
          }
        >
          {!data?.dailyTrend?.length ? (
            <Empty description="Belum ada data tren" />
          ) : (
            <div className="overflow-x-auto pb-2">
              <div
                className="flex items-end gap-1.5 h-48 min-w-[480px]"
                role="img"
                aria-label="Grafik batang tren harian views dan clicks"
              >
                {data.dailyTrend.map((point) => {
                  const viewHeight = Math.max(
                    point.views > 0 ? 4 : 0,
                    Math.round((point.views / maxDailyTotal) * 100),
                  );
                  const clickHeight = Math.max(
                    point.clicks > 0 ? 4 : 0,
                    Math.round((point.clicks / maxDailyTotal) * 100),
                  );
                  const showLabel =
                    days <= 14 ||
                    data.dailyTrend.indexOf(point) %
                      Math.ceil(days / 10) ===
                      0;

                  return (
                    <Tooltip
                      key={point.date}
                      title={
                        <div className="text-xs space-y-0.5">
                          <div className="font-bold">{point.date}</div>
                          <div>Views: {point.views}</div>
                          <div>Clicks: {point.clicks}</div>
                          <div>Sessions: {point.sessions}</div>
                        </div>
                      }
                    >
                      <div className="flex-1 flex flex-col items-center justify-end h-full min-w-[10px]">
                        <div className="w-full flex items-end justify-center gap-[2px] h-40">
                          <div
                            className="w-1/2 max-w-[12px] bg-indigo-600 rounded-t-xs transition-all"
                            style={{ height: `${viewHeight}%` }}
                          />
                          <div
                            className="w-1/2 max-w-[12px] bg-amber-400 rounded-t-xs transition-all"
                            style={{ height: `${clickHeight}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono-cms text-slate-400 mt-1.5 h-4">
                          {showLabel ? formatShortDate(point.date) : ''}
                        </span>
                      </div>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <Card
              title="Top Clicked Targets"
              size="small"
              className="h-full cms-card"
            >
              <Table
                rowKey={(r) => `${r.eventType}-${r.target}`}
                columns={topTargetColumns}
                dataSource={data?.topTargets ?? []}
                pagination={false}
                size="small"
                locale={{ emptyText: 'Belum ada klik tercatat' }}
              />
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <BreakdownCard
                  title="Perangkat"
                  items={data?.breakdowns.devices ?? []}
                  accentColor="#4F46E5"
                />
              </Col>
              <Col xs={24} sm={12}>
                <BreakdownCard
                  title="Bahasa"
                  items={data?.breakdowns.languages ?? []}
                  accentColor="#0EA5E9"
                />
              </Col>
              <Col xs={24} sm={12}>
                <BreakdownCard
                  title="Kota"
                  items={data?.breakdowns.cities ?? []}
                  accentColor="#10B981"
                />
              </Col>
              <Col xs={24} sm={12}>
                <BreakdownCard
                  title="Negara"
                  items={data?.breakdowns.countries ?? []}
                  accentColor="#14B8A6"
                />
              </Col>
              <Col xs={24} sm={12}>
                <BreakdownCard
                  title="Referrer"
                  items={data?.breakdowns.referrers ?? []}
                  accentColor="#F59E0B"
                />
              </Col>
            </Row>
          </Col>
        </Row>

        <Card
          title="Aktivitas Terbaru"
          size="small"
          className="cms-card"
        >
          <Table
            rowKey="id"
            columns={recentColumns}
            dataSource={data?.recentEvents ?? []}
            pagination={{ pageSize: 10, hideOnSinglePage: true }}
            scroll={{ x: 640 }}
            size="small"
            locale={{ emptyText: 'Belum ada aktivitas tercatat' }}
          />
        </Card>
        </div>
      </Spin>
    </div>
  );
};
