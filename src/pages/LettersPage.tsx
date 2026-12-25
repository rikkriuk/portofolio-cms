import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  BgColorsOutlined,
  CheckCircleFilled,
  DeleteOutlined,
  LockOutlined,
  LogoutOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  SoundOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Popconfirm,
  Result,
  Row,
  Space,
  Spin,
  Statistic,
  Switch,
  Tabs,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { cmsApi } from '../services/api';
import {
  PrivateLetterTheme,
  type PrivateLetterDetail,
  type UpdatePrivateLetterPayload,
} from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface LetterThemeOption {
  id: PrivateLetterTheme;
  name: string;
  subtitle: string;
  mood: string;
  description: string;
  previewBg: string;
  previewCard: string;
  previewInk: string;
  previewAccent: string;
  swatches: string[];
  badge: string;
}

const ThemeSelectorGrid = ({
  value = PrivateLetterTheme.ROSE_MOON,
  onChange,
  disabled = false,
}: {
  value?: PrivateLetterTheme;
  onChange?: (next: PrivateLetterTheme) => void;
  disabled?: boolean;
}) => (
  <Row gutter={[16, 16]}>
    {LETTER_THEME_OPTIONS.map((option) => {
      const isSelected = value === option.id;
      return (
        <Col xs={24} md={8} key={option.id}>
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-pressed={isSelected}
            onClick={() => {
              if (!disabled) onChange?.(option.id);
            }}
            onKeyDown={(e) => {
              if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onChange?.(option.id);
              }
            }}
            className={`h-full rounded-xl border-2 p-4 transition-all ${
              disabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
            } ${
              isSelected
                ? 'border-[#4F46E5] bg-indigo-50/50 shadow-md ring-2 ring-[#4F46E5]/20'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className="relative h-28 rounded-lg p-3 mb-3 border overflow-hidden flex flex-col justify-between"
              style={{
                background: option.previewBg,
                borderColor: `${option.previewAccent}55`,
                color: option.previewInk,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] tracking-widest uppercase font-semibold px-1.5 py-0.5 rounded"
                  style={{
                    background: `${option.previewAccent}24`,
                    color: option.previewAccent,
                  }}
                >
                  {option.badge}
                </span>
                {option.id === PrivateLetterTheme.MIDNIGHT_VINYL ? (
                  <div
                    className="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                    style={{
                      background: '#111118',
                      borderColor: option.previewAccent,
                    }}
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: option.previewAccent }}
                    />
                  </div>
                ) : (
                  <div
                    className="w-5 h-5 rounded-full border"
                    style={{
                      background: option.previewAccent,
                      borderColor: option.previewInk,
                      opacity: 0.9,
                    }}
                  />
                )}
              </div>

              <div
                className="rounded px-2.5 py-2 border"
                style={{
                  background: option.previewCard,
                  borderColor: `${option.previewAccent}44`,
                }}
              >
                <div
                  className="h-2 w-20 rounded-full mb-1.5"
                  style={{ background: option.previewAccent }}
                />
                <div
                  className="h-1.5 w-full rounded-full opacity-45"
                  style={{ background: option.previewInk }}
                />
                <div
                  className="h-1.5 w-3/4 rounded-full opacity-35 mt-1"
                  style={{ background: option.previewInk }}
                />
              </div>
            </div>

            <div className="flex items-start justify-between gap-2 mb-1">
              <div>
                <div className="font-bold text-slate-900 text-sm">{option.name}</div>
                <div className="text-xs text-slate-500">{option.subtitle}</div>
              </div>
              {isSelected && (
                <CheckCircleFilled className="text-[#4F46E5] text-lg shrink-0" />
              )}
            </div>

            <Tag color={isSelected ? 'indigo' : 'default'} className="my-1.5">
              {option.mood}
            </Tag>

            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              {option.description}
            </p>

            <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 mr-1">Palet:</span>
              {option.swatches.map((hex) => (
                <span
                  key={hex}
                  title={hex}
                  className="w-4 h-4 rounded-full border border-black/15 inline-block"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </Col>
      );
    })}
  </Row>
);

const LETTER_THEME_OPTIONS: LetterThemeOption[] = [
  {
    id: PrivateLetterTheme.ROSE_MOON,
    name: 'Rose Parchment & Bulan',
    subtitle: 'Tema Klasik (Original)',
    mood: 'Puitis · Intim · Melankolis',
    description:
      'Kertas mawar lembut dengan mode malam berbintang, bulan interaktif sabit-ke-purnama, bunga jatuh, kunang-kunang, efek ketik berpena, dan amplop menutup.',
    previewBg: '#fbf3f6',
    previewCard: '#fffaf9',
    previewInk: '#4a3242',
    previewAccent: '#d98fa3',
    swatches: ['#fbf3f6', '#d98fa3', '#b6a1d1', '#0e111b'],
    badge: 'KLASIK',
  },
  {
    id: PrivateLetterTheme.MIDNIGHT_VINYL,
    name: 'Midnight Vinyl & Gold Foil',
    subtitle: 'Tema Salon Tengah Malam',
    mood: 'Mewah · Reflektif · Sinematik',
    description:
      'Salon gelap beludru obsidian dengan bingkai emas Champagne, piringan hitam vinyl berputar yang tersinkron musik, lampu baca meja, dan segel lilin emas.',
    previewBg: '#0a0a0f',
    previewCard: '#14141d',
    previewInk: '#f4efe6',
    previewAccent: '#e5c37e',
    swatches: ['#0a0a0f', '#e5c37e', '#b97c52', '#f5efe4'],
    badge: 'BARU',
  },
  {
    id: PrivateLetterTheme.BOTANICAL_ATELIER,
    name: 'Botanical Sunroom & Washi',
    subtitle: 'Tema Galeri Alam & Kertas Jepang',
    mood: 'Tenang · Hangat · Sastra',
    description:
      'Kertas Washi krem bertekstur dengan bias cahaya dedaunan (komorebi), ilustrasi botani minimalis, cap Hanko vertikal, dan mode senja lumut yang syahdu.',
    previewBg: '#f7f4ec',
    previewCard: '#fffdf7',
    previewInk: '#253129',
    previewAccent: '#5c735f',
    swatches: ['#f7f4ec', '#5c735f', '#c26d53', '#131917'],
    badge: 'BARU',
  },
];

interface LetterMomentFormValue {
  time: string;
  paragraphsText: string;
  isClosing: boolean;
}

interface LetterFormValues {
  theme: PrivateLetterTheme;
  isActive: boolean;
  notifyTelegram: boolean;
  recipientName: string;
  accessCode: string;
  title: string;
  kicker: string;
  stampText: string;
  closingSign: string;
  outroText: string;
  authorInitial: string;
  postmarkTop: string;
  postmarkBig: string;
  postmarkBottom: string;
  songTitle: string;
  songArtist: string;
  moments: LetterMomentFormValue[];
}

function toFormValues(data: PrivateLetterDetail): LetterFormValues {
  return {
    theme: data.theme || PrivateLetterTheme.ROSE_MOON,
    isActive: data.isActive,
    notifyTelegram: data.notifyTelegram,
    recipientName: data.recipientName || '',
    accessCode: '',
    title: data.title || '',
    kicker: data.kicker || '',
    stampText: data.stampText || '',
    closingSign: data.closingSign || '',
    outroText: data.outroText || '',
    authorInitial: data.authorInitial || '',
    postmarkTop: data.postmark?.top || '',
    postmarkBig: data.postmark?.big || '',
    postmarkBottom: data.postmark?.bottom || '',
    songTitle: data.song?.title || '',
    songArtist: data.song?.artist || '',
    moments: (data.moments || []).map((m) => ({
      time: m.time || '',
      paragraphsText: (m.paragraphs || []).join('\n\n'),
      isClosing: Boolean(m.isClosing),
    })),
  };
}

export const LettersPage = () => {
  const { can } = useAuth();
  const [form] = Form.useForm<LetterFormValues>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [detail, setDetail] = useState<PrivateLetterDetail | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [loadingAudioPreview, setLoadingAudioPreview] = useState(false);

  const canDetail = can('LETTER', 'DETAIL');
  const canUpdate = can('LETTER', 'UPDATE');

  const clearAudioPreview = useCallback(() => {
    setAudioPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const fetchLetter = useCallback(async () => {
    if (!canDetail) return;
    setLoading(true);
    try {
      const data = await cmsApi.letters.getDefault();
      setDetail(data);
      form.setFieldsValue(toFormValues(data));
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal memuat data surat');
    } finally {
      setLoading(false);
    }
  }, [canDetail, form]);

  useEffect(() => {
    fetchLetter();
    return () => {
      clearAudioPreview();
    };
  }, [fetchLetter, clearAudioPreview]);

  if (!canDetail) {
    return (
      <Result
        status="403"
        title="Akses Ditolak"
        subTitle="Anda tidak memiliki izin LETTER:DETAIL untuk melihat surat pribadi."
      />
    );
  }

  const safeTrim = (value: unknown, fallback = ''): string =>
    typeof value === 'string' ? value.trim() : fallback;

  const handleSave = async (submittedValues: Partial<LetterFormValues>) => {
    setSaving(true);
    try {
      const values = {
        ...(detail ? toFormValues(detail) : {}),
        ...form.getFieldsValue(true),
        ...submittedValues,
      } as Partial<LetterFormValues>;

      const songTitle = safeTrim(values.songTitle);
      const songArtist = safeTrim(values.songArtist);

      const payload: UpdatePrivateLetterPayload = {
        theme:
          (values.theme as PrivateLetterTheme | undefined) ??
          detail?.theme ??
          PrivateLetterTheme.ROSE_MOON,
        isActive: values.isActive ?? detail?.isActive ?? true,
        notifyTelegram: values.notifyTelegram ?? detail?.notifyTelegram ?? true,
        recipientName: safeTrim(values.recipientName, detail?.recipientName || ''),
        title: safeTrim(values.title, detail?.title || ''),
        kicker: safeTrim(values.kicker),
        stampText: safeTrim(values.stampText),
        closingSign: safeTrim(values.closingSign),
        outroText: safeTrim(values.outroText),
        authorInitial: safeTrim(values.authorInitial),
        postmark: {
          top: safeTrim(values.postmarkTop),
          big: safeTrim(values.postmarkBig),
          bottom: safeTrim(values.postmarkBottom),
        },
        ...(songTitle || songArtist
          ? {
              song: {
                title: songTitle,
                artist: songArtist,
              },
            }
          : {}),
        moments: Array.isArray(values.moments)
          ? values.moments.map((m) => ({
              time: safeTrim(m?.time) ? safeTrim(m?.time) : null,
              paragraphs: safeTrim(m?.paragraphsText)
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean),
              isClosing: Boolean(m?.isClosing),
            }))
          : detail?.moments || [],
      };

      const trimmedPin = safeTrim(values.accessCode);
      if (trimmedPin) {
        payload.accessCode = trimmedPin;
      }

      const updated = await cmsApi.letters.updateDefault(payload);
      setDetail(updated);
      form.setFieldsValue(toFormValues(updated));
      message.success('Surat pribadi tersimpan terenkripsi.');
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan surat');
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async () => {
    setRevoking(true);
    try {
      const res = await cmsApi.letters.revokeDefault();
      setDetail((prev) => (prev ? { ...prev, tokenVersion: res.tokenVersion } : prev));
      message.success(
        `Semua sesi penerima dicabut (versi token sekarang: v${res.tokenVersion}).`,
      );
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal mencabut sesi');
    } finally {
      setRevoking(false);
    }
  };

  const handleAudioPreview = async () => {
    setLoadingAudioPreview(true);
    clearAudioPreview();
    try {
      const blobUrl = await cmsApi.letters.fetchAudioBlobUrl();
      setAudioPreviewUrl(blobUrl);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal memutar audio');
    } finally {
      setLoadingAudioPreview(false);
    }
  };

  const selectedTheme =
    Form.useWatch('theme', form) || detail?.theme || PrivateLetterTheme.ROSE_MOON;
  const activeThemeMeta =
    LETTER_THEME_OPTIONS.find((item) => item.id === selectedTheme) ||
    LETTER_THEME_OPTIONS[0];

  if (loading && !detail) {
    return (
      <div className="py-24 flex justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={4} className="!mb-1">
            Private Letter & Access Control
          </Title>
          <Text type="secondary">
            Konten surat terenkripsi AES-256-GCM di server dan hanya terbuka dengan verifikasi 2 tahap.
          </Text>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={fetchLetter} loading={loading}>
            Muat Ulang
          </Button>
          {canUpdate && (
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={() => form.submit()}
            >
              Simpan Perubahan
            </Button>
          )}
        </Space>
      </div>

      {detail && (
        <Row gutter={[16, 16]}>
          <Col xs={12} md={6}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Status Akses"
                value={detail.isActive ? 'Aktif' : 'Nonaktif'}
                valueStyle={{ color: detail.isActive ? '#16A34A' : '#DC2626', fontSize: 18 }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" className="h-full cms-card">
              <Statistic title="Total Dibuka" value={detail.accessCount} />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" className="h-full cms-card">
              <div className="text-xs text-slate-500 mb-1">Desain Aktif</div>
              <div className="font-semibold text-sm truncate flex items-center gap-1.5">
                <BgColorsOutlined className="text-indigo-500" />
                <span>{activeThemeMeta.name}</span>
              </div>
              <Tag className="mt-1" color="indigo">
                v{detail.tokenVersion} token
              </Tag>
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" className="h-full cms-card">
              <Statistic
                title="Terakhir Dibuka"
                value={
                  detail.lastAccessedAt
                    ? new Date(detail.lastAccessedAt).toLocaleString('id-ID')
                    : 'Belum pernah'
                }
                valueStyle={{ fontSize: 14 }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Form form={form} layout="vertical" onFinish={handleSave} disabled={!canUpdate}>
        <Card>
          <Tabs
            items={[
              {
                key: 'theme',
                label: (
                  <span>
                    <BgColorsOutlined className="mr-1.5" />
                    Desain & Tema
                  </span>
                ),
                forceRender: true,
                children: (
                  <div className="flex flex-col gap-4">
                    <Alert
                      type="info"
                      showIcon
                      icon={<BgColorsOutlined />}
                      message="Pilih Desain Halaman Surat (/letters)"
                      description="Setiap tema memakai seluruh teks, cap pos, momen, dan musik yang sama tanpa mengubah isi tulisan Anda. Pilih kartu tema di bawah lalu klik Simpan Perubahan."
                    />

                    <Form.Item name="theme" className="!mb-0">
                      <ThemeSelectorGrid disabled={!canUpdate} />
                    </Form.Item>
                  </div>
                ),
              },
              {
                key: 'security',
                label: 'Penerima & Keamanan',
                forceRender: true,
                children: (
                  <div className="flex flex-col gap-4">
                    <Alert
                      type="info"
                      showIcon
                      icon={<LockOutlined />}
                      message="Keamanan Privasi End-to-End"
                      description="Nama penerima di-hash dengan HMAC-SHA256, PIN di-hash dengan scrypt, dan seluruh isi surat disimpan terenkripsi AES-256-GCM. File MP3 disimpan di storage privat server (bukan bucket publik)."
                    />

                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item
                          name="recipientName"
                          label="Nama Penerima (Kunci Tahap 1)"
                          rules={[{ required: true, message: 'Nama penerima wajib diisi' }]}
                          extra="Pencocokan bersifat case-insensitive dan menormalisasi spasi."
                        >
                          <Input placeholder="Nama lengkap penerima" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={12}>
                        <Form.Item
                          name="accessCode"
                          label="PIN / Kode Akses Baru (Kunci Tahap 2)"
                          extra={
                            detail?.hasAccessCode
                              ? 'PIN saat ini sudah tersimpan aman. Kosongkan bila tidak ingin mengganti.'
                              : 'Belum ada PIN tersimpan. Wajib isi PIN baru.'
                          }
                        >
                          <Input.Password
                            placeholder="Kosongkan untuk tetap memakai PIN lama"
                            autoComplete="new-password"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item
                          name="isActive"
                          label="Aktifkan Gerbang Surat (/letters)"
                          valuePropName="checked"
                        >
                          <Switch checkedChildren="Aktif" unCheckedChildren="Terkunci" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={12}>
                        <Form.Item
                          name="notifyTelegram"
                          label="Kirim Notifikasi Telegram Saat Surat Dibuka"
                          valuePropName="checked"
                        >
                          <Switch checkedChildren="Nyala" unCheckedChildren="Mati" />
                        </Form.Item>
                      </Col>
                    </Row>

                    {canUpdate && (
                      <div className="pt-2">
                        <Popconfirm
                          title="Cabut semua sesi penerima aktif?"
                          description="Token pembaca yang sedang terbuka akan langsung ditolak server dan harus memasukkan nama + PIN ulang."
                          onConfirm={handleRevoke}
                          okText="Cabut Sesi"
                          cancelText="Batal"
                        >
                          <Button
                            danger
                            icon={<LogoutOutlined />}
                            loading={revoking}
                            disabled={false}
                          >
                            Cabut Semua Sesi Penerima Aktif
                          </Button>
                        </Popconfirm>
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'content',
                label: 'Isi Surat, Cap & Momen',
                forceRender: true,
                children: (
                  <div className="flex flex-col gap-4">
                    <Row gutter={16}>
                      <Col xs={24} md={14}>
                        <Form.Item
                          name="title"
                          label="Judul Surat (Hero Title)"
                          rules={[{ required: true }]}
                        >
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={10}>
                        <Form.Item name="kicker" label="Kicker Atas Judul">
                          <Input />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col xs={24} md={8}>
                        <Form.Item name="postmarkTop" label="Cap Pos Atas">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={8}>
                        <Form.Item name="postmarkBig" label="Cap Pos Tengah">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={8}>
                        <Form.Item name="postmarkBottom" label="Cap Pos Tahun">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col xs={24} md={8}>
                        <Form.Item name="stampText" label="Stempel Kertas">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={8}>
                        <Form.Item name="closingSign" label="Tanda Tangan Penutup">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={4}>
                        <Form.Item name="authorInitial" label="Inisial">
                          <Input placeholder="" maxLength={6} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={4}>
                        <Form.Item name="outroText" label="Teks Penutup">
                          <Input placeholder="Opsional" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Divider orientation="left">
                      Momen / Paragraf Surat (Gunakan ==teks== untuk garis bawah sorotan)
                    </Divider>

                    <Form.List name="moments">
                      {(fields, { add, remove, move }) => (
                        <div className="flex flex-col gap-4">
                          {fields.map((field, index) => (
                            <Card
                              key={field.key}
                              size="small"
                              title={`Bagian #${index + 1}`}
                              extra={
                                canUpdate && (
                                  <Space size="small">
                                    <Button
                                      size="small"
                                      icon={<ArrowUpOutlined />}
                                      disabled={index === 0}
                                      onClick={() => move(index, index - 1)}
                                    />
                                    <Button
                                      size="small"
                                      icon={<ArrowDownOutlined />}
                                      disabled={index === fields.length - 1}
                                      onClick={() => move(index, index + 1)}
                                    />
                                    <Button
                                      size="small"
                                      danger
                                      icon={<DeleteOutlined />}
                                      onClick={() => remove(field.name)}
                                    />
                                  </Space>
                                )
                              }
                            >
                              <Row gutter={16} align="middle">
                                <Col xs={24} md={14}>
                                  <Form.Item
                                    name={[field.name, 'time']}
                                    label="Label Waktu / Chapter (opsional)"
                                  >
                                    <Input placeholder="Kosongkan untuk tanpa label waktu" />
                                  </Form.Item>
                                </Col>
                                <Col xs={24} md={10}>
                                  <Form.Item
                                    name={[field.name, 'isClosing']}
                                    label="Bagian Penutup (tampilkan tanda tangan)"
                                    valuePropName="checked"
                                  >
                                    <Switch />
                                  </Form.Item>
                                </Col>
                              </Row>
                              <Form.Item
                                name={[field.name, 'paragraphsText']}
                                label="Paragraf (pisahkan antar paragraf dengan satu baris kosong)"
                              >
                                <TextArea rows={5} />
                              </Form.Item>
                            </Card>
                          ))}
                          {canUpdate && (
                            <Button
                              type="dashed"
                              block
                              icon={<PlusOutlined />}
                              onClick={() =>
                                add({ time: '', paragraphsText: '', isClosing: false })
                              }
                            >
                              Tambah Bagian Momen Surat
                            </Button>
                          )}
                        </div>
                      )}
                    </Form.List>
                  </div>
                ),
              },
              {
                key: 'audio',
                label: 'Musik Latar (Privat)',
                forceRender: true,
                children: (
                  <div className="flex flex-col gap-4">
                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item name="songTitle" label="Judul Lagu">
                          <Input placeholder="Judul lagu" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={12}>
                        <Form.Item name="songArtist" label="Artis / Penyanyi">
                          <Input placeholder="Nama artis" />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Card size="small" title="File MP3 Privat">
                      <Space direction="vertical" className="w-full" size="middle">
                        <div className="flex flex-wrap items-center gap-3">
                          <Tag color={detail?.hasAudio ? 'green' : 'default'}>
                            {detail?.hasAudio
                              ? `Terpasang: ${detail.audioFilename || 'song.mp3'}`
                              : 'Belum ada file audio'}
                          </Tag>

                          {detail?.hasAudio && (
                            <Button
                              icon={<SoundOutlined />}
                              loading={loadingAudioPreview}
                              disabled={false}
                              onClick={handleAudioPreview}
                            >
                              Putar Pratinjau Audio
                            </Button>
                          )}

                          {canUpdate && (
                            <Upload
                              accept=".mp3,audio/mpeg"
                              showUploadList={false}
                              customRequest={async (options) => {
                                const file = options.file as File;
                                setUploadingAudio(true);
                                try {
                                  const res = await cmsApi.letters.uploadAudio(file);
                                  setDetail((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          hasAudio: res.hasAudio,
                                          audioFilename: res.audioFilename,
                                        }
                                      : prev,
                                  );
                                  message.success('File MP3 privat berhasil diperbarui.');
                                  options.onSuccess?.(res);
                                } catch (err) {
                                  const msg =
                                    err instanceof Error
                                      ? err.message
                                      : 'Gagal upload audio';
                                  message.error(msg);
                                  options.onError?.(new Error(msg));
                                } finally {
                                  setUploadingAudio(false);
                                }
                              }}
                            >
                              <Button icon={<UploadOutlined />} loading={uploadingAudio}>
                                Upload MP3 Baru (maks 20MB)
                              </Button>
                            </Upload>
                          )}
                        </div>

                        {audioPreviewUrl && (
                          <audio
                            controls
                            autoPlay
                            src={audioPreviewUrl}
                            className="w-full max-w-md"
                          />
                        )}
                      </Space>
                    </Card>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </Form>
    </div>
  );
};
