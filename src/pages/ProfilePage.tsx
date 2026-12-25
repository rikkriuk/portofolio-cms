import {
  GlobalOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Form,
  Image,
  Input,
  Row,
  Select,
  Space,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import { useEffect, useState } from 'react';
import { ImageUploadField } from '../components/ImageUploadField';
import { resolvePendingUpload } from '../utils/pendingUploads';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import { cmsApi } from '../services/api';
import type { SiteProfile } from '../types';

const { Text } = Typography;
const { TextArea } = Input;

export const ProfilePage = () => {
  const { can } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialProfile, setInitialProfile] = useState<SiteProfile | null>(null);

  const photoWatch = Form.useWatch(['general', 'profilePhotoUrl'], form) as string | undefined;
  const fullNameWatch = Form.useWatch(['general', 'fullName'], form) as string | undefined;
  const brandWatch = Form.useWatch(['general', 'brandName'], form) as string | undefined;
  const signatureWatch = Form.useWatch(['general', 'signatureTag'], form) as string | undefined;
  const pdfUrlWatch = Form.useWatch('pdfUrl', form) as string | undefined;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await cmsApi.profile.get();
        if (!active) return;
        const normalizedProfile: SiteProfile = {
          ...profile,
          pdfUrl:
            profile.pdfUrl ||
            (typeof profile.resume?.id?.pdfUrl === 'string' && profile.resume.id.pdfUrl) ||
            (typeof profile.resume?.en?.pdfUrl === 'string' && profile.resume.en.pdfUrl) ||
            null,
        };
        setInitialProfile(normalizedProfile);
        form.setFieldsValue(normalizedProfile);
      } catch (err) {
        if (active) {
          message.error(err instanceof Error ? err.message : 'Gagal memuat profil');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [form]);

  const handleSave = async (values: any) => {
    setSaving(true);
    try {
      const normalizedPdfUrl =
        typeof values?.pdfUrl === 'string' && values.pdfUrl.trim().length > 0
          ? values.pdfUrl.trim()
          : null;
      const uploadedPhotoUrl = await resolvePendingUpload(
        values?.general?.profilePhotoUrl,
      );
      const updated = await cmsApi.profile.update({
        ...values,
        general: {
          ...(values?.general ?? {}),
          profilePhotoUrl: uploadedPhotoUrl ?? '',
        },
        pdfUrl: normalizedPdfUrl,
      });
      setInitialProfile(updated);
      form.setFieldsValue(updated);
      message.success('Profil & copywriting berhasil disimpan.');
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  const LocaleBadge = ({ locale }: { locale: 'id' | 'en' }) => (
    <Tag color={locale === 'id' ? 'red' : 'blue'} style={{ fontWeight: 700, margin: 0 }}>
      {locale === 'id' ? 'ID • INDONESIA' : 'EN • ENGLISH'}
    </Tag>
  );

  const renderHeroColumn = (locale: 'id' | 'en') => (
    <div className="cms-locale-col space-y-1">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
        <LocaleBadge locale={locale} />
        <Text type="secondary" className="text-xs">
          Teks Hero Section
        </Text>
      </div>
      <Row gutter={12}>
        <Col xs={12}>
          <Form.Item label="Hello Badge" name={['hero', locale, 'helloBadge']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Location Badge" name={['hero', locale, 'locationBadge']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Greeting Prefix" name={['hero', locale, 'greetingPrefix']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Greeting Subject" name={['hero', locale, 'greetingIam']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Rotating Role Titles" name={['hero', locale, 'roles']}>
            <Select mode="tags" placeholder="Ketik role lalu Enter..." />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Bio Pembuka" name={['hero', locale, 'bioStart']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Highlight Pengalaman" name={['hero', locale, 'bioExperience']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Bio Tengah" name={['hero', locale, 'bioMiddle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Highlight Apps" name={['hero', locale, 'bioApps']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Bio Penutup" name={['hero', locale, 'bioEnd']}>
            <TextArea rows={2} />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Tombol Resume" name={['hero', locale, 'viewResume']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Tombol Hire Me" name={['hero', locale, 'hireMe']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Badge Tersedia (Mobile)" name={['hero', locale, 'availableShort']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Badge Tersedia (Desktop)" name={['hero', locale, 'availableLong']}>
            <Input />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  const renderResumeColumn = (locale: 'id' | 'en') => (
    <div className="cms-locale-col">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
        <LocaleBadge locale={locale} />
        <Text type="secondary" className="text-xs">
          Override pdfUrl khusus {locale.toUpperCase()} (opsional)
        </Text>
      </div>
      <Form.Item
        label={`Link Resume Khusus ${locale.toUpperCase()} (Opsional)`}
        name={['resume', locale, 'pdfUrl']}
        tooltip="Kosongkan untuk mengikuti pdfUrl utama di Tab 1 (Identitas & Foto)."
      >
        <Input
          placeholder="https://docs.google.com/document/d/.../edit?usp=sharing"
          allowClear
        />
      </Form.Item>
    </div>
  );

  const renderSectionsColumn = (locale: 'id' | 'en') => (
    <div className="cms-locale-col">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
        <LocaleBadge locale={locale} />
        <Text type="secondary" className="text-xs">
          Judul Section & Footer
        </Text>
      </div>
      <Row gutter={12}>
        <Col xs={12}>
          <Form.Item label="Stack Eyebrow" name={['sections', locale, 'stackEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Stack Title" name={['sections', locale, 'stackTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Stack Subtitle" name={['sections', locale, 'stackSubtitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12} sm={6}>
          <Form.Item label="Subheading Tech Stack" name={['sections', locale, 'stackTechHeading']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12} sm={6}>
          <Form.Item label="Subheading Tools" name={['sections', locale, 'stackToolsHeading']}>
            <Input placeholder={locale === 'id' ? 'PERANGKAT & TOOLS' : 'TOOLS & WORKFLOW'} />
          </Form.Item>
        </Col>
        <Col xs={12} sm={6}>
          <Form.Item label="Subheading Soft Skills" name={['sections', locale, 'stackSoftHeading']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12} sm={6}>
          <Form.Item label="Subheading Bahasa" name={['sections', locale, 'stackLanguagesHeading']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Projects Eyebrow" name={['sections', locale, 'projectsEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Projects Title" name={['sections', locale, 'projectsTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Work Eyebrow" name={['sections', locale, 'workEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Work Title" name={['sections', locale, 'workTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Work Subtitle" name={['sections', locale, 'workSubtitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Education Eyebrow" name={['sections', locale, 'eduEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Education Title" name={['sections', locale, 'eduTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Bootcamp Eyebrow" name={['sections', locale, 'bootcampEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Bootcamp Title" name={['sections', locale, 'bootcampTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Petunjuk Klik Pendidikan" name={['sections', locale, 'eduClickHint']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Certificates Eyebrow" name={['sections', locale, 'certEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Certificates Title" name={['sections', locale, 'certTitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Certificates Subtitle" name={['sections', locale, 'certSubtitle']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Contact Eyebrow" name={['sections', locale, 'contactEyebrow']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Contact Line 1" name={['sections', locale, 'contactHeading1']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Contact Line 2" name={['sections', locale, 'contactHeading2']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Contact Line 3" name={['sections', locale, 'contactHeading3']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Teks Sebelum Email" name={['sections', locale, 'contactDescBefore']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item label="Teks Sesudah Email" name={['sections', locale, 'contactDescAfter']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Footer Role Line" name={['sections', locale, 'footerRoleLine']}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24}>
          <Form.Item label="Footer Copyright" name={['sections', locale, 'footerCopyright']}>
            <Input />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSave}
      onFinishFailed={() =>
        message.error('Periksa kembali kolom wajib di semua tab profil.')
      }
    >
      <div className="space-y-5 pb-16">
        <PageHeader
          title="Hero, Resume & Copywriting"
          subtitle="Sunting identitas situs, foto profil, teks bilingual (ID & EN), bahasa, dan tautan sosial."
          icon={<GlobalOutlined />}
          extra={
            can('SITE_PROFILE', 'UPDATE') && (
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={saving}
              >
                Simpan Perubahan
              </Button>
            )
          }
        />

        <Card loading={loading} className="cms-card">
          <Tabs
            items={[
              {
                key: 'general',
                label: '1. Identitas & Foto',
                forceRender: true,
                children: (
                  <Row gutter={24}>
                    <Col xs={24} lg={16}>
                      <Row gutter={12}>
                        <Col xs={24} sm={10}>
                          <Form.Item label="Brand Navbar" name={['general', 'brandName']}>
                            <Input placeholder="RIKKRIUK.DEV" />
                          </Form.Item>
                        </Col>
                        <Col xs={12} sm={6}>
                          <Form.Item label="Version Badge" name={['general', 'versionBadge']}>
                            <Input placeholder="v2.0" />
                          </Form.Item>
                        </Col>
                        <Col xs={12} sm={8}>
                          <Form.Item label="Tag Kartu Foto" name={['general', 'signatureTag']}>
                            <Input placeholder="RIKI.TSX" />
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                          <Form.Item label="Nama Lengkap" name={['general', 'fullName']}>
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                          <Form.Item label="Email Kontak" name={['general', 'email']}>
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                          <Form.Item label="No. WhatsApp / HP" name={['general', 'phone']}>
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col xs={24}>
                          <Form.Item
                            label="Link CV / Resume (pdfUrl — Google Docs / PDF)"
                            name="pdfUrl"
                            tooltip="Tempel link Google Docs (Anyone with link -> Viewer) atau URL PDF langsung; otomatis dipakai Modal Preview & Download PDF di web."
                          >
                            <Input
                              placeholder="https://docs.google.com/document/d/.../edit?usp=sharing"
                              allowClear
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24}>
                          <Form.Item
                            label="Foto Profil Hero (Upload atau URL)"
                            name={['general', 'profilePhotoUrl']}
                          >
                            <ImageUploadField folder="profile" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Col>

                    <Col xs={24} lg={8}>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <Text strong className="text-xs uppercase tracking-wider text-slate-500 block">
                          Preview Kartu Identitas
                        </Text>
                        <div className="bg-[#FAF7F2] border-2 border-[#18181B] rounded-lg p-3 shadow-[4px_4px_0_0_#18181B] space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono-cms font-bold">
                            <span>{brandWatch || 'RIKKRIUK.DEV'}</span>
                            <Tag color="green" style={{ margin: 0 }}>
                              LIVE PREVIEW
                            </Tag>
                          </div>
                          <div className="aspect-square w-full overflow-hidden rounded border-2 border-[#18181B] bg-slate-200 flex items-center justify-center">
                            {photoWatch ? (
                              <Image
                                src={photoWatch}
                                alt={fullNameWatch || 'Foto Profil'}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <Text type="secondary">Belum ada foto</Text>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-xs font-mono-cms font-bold pt-1">
                            <span>{signatureWatch || 'RIKI.TSX'}</span>
                            <span className="px-1.5 py-0.5 bg-[#FFE066] border border-[#18181B] rounded-xs">
                              {'{ }'}
                            </span>
                          </div>
                        </div>
                        <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                          <Text type="secondary">CV / Resume (pdfUrl):</Text>
                          {pdfUrlWatch ? (
                            <a
                              href={pdfUrlWatch}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-indigo-600 hover:underline truncate max-w-[180px]"
                            >
                              Buka Link CV →
                            </a>
                          ) : (
                            <Text type="secondary">Belum diatur</Text>
                          )}
                        </div>
                      </div>
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'languages-socials',
                label: '2. Bahasa & Sosmed',
                forceRender: true,
                children: (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      <Card size="small" title="Kemampuan Bahasa (Bagian Stack)" className="bg-slate-50">
                        <Form.List name="languages">
                          {(fields, { add, remove }) => (
                            <div className="space-y-3">
                              {fields.map((field) => (
                                <div
                                  key={field.key}
                                  className="p-3 bg-white border border-slate-200 rounded-lg space-y-2"
                                >
                                  <Row gutter={8} align="middle">
                                    <Col xs={24} sm={10}>
                                      <Form.Item
                                        name={[field.name, 'labelId']}
                                        rules={[{ required: true }]}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input placeholder="Label ID (mis. INDONESIA)" />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={24} sm={9}>
                                      <Form.Item
                                        name={[field.name, 'labelEn']}
                                        rules={[{ required: true }]}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input placeholder="Label EN" />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={18} sm={4}>
                                      <Form.Item
                                        name={[field.name, 'variant']}
                                        initialValue="neutral"
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Select
                                          options={[
                                            { label: 'Mint', value: 'mint' },
                                            { label: 'Putih', value: 'neutral' },
                                          ]}
                                        />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={6} sm={1} className="text-right">
                                      <Button
                                        type="text"
                                        danger
                                        icon={<MinusCircleOutlined />}
                                        onClick={() => remove(field.name)}
                                      />
                                    </Col>
                                  </Row>
                                </div>
                              ))}
                              <Button
                                type="dashed"
                                icon={<PlusOutlined />}
                                onClick={() => add({ variant: 'neutral' })}
                                block
                              >
                                Tambah Bahasa
                              </Button>
                            </div>
                          )}
                        </Form.List>
                      </Card>
                    </Col>

                    <Col xs={24} lg={12}>
                      <Card size="small" title="Tautan Social Media & Footer" className="bg-slate-50">
                        <Form.List name="socials">
                          {(fields, { add, remove }) => (
                            <div className="space-y-3">
                              {fields.map((field) => (
                                <div
                                  key={field.key}
                                  className="p-3 bg-white border border-slate-200 rounded-lg"
                                >
                                  <Row gutter={8} align="middle">
                                    <Col xs={12} sm={6}>
                                      <Form.Item
                                        name={[field.name, 'label']}
                                        rules={[{ required: true }]}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input placeholder="GitHub" />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={12} sm={6}>
                                      <Form.Item
                                        name={[field.name, 'iconKey']}
                                        initialValue="GitHub"
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Select
                                          options={[
                                            { label: 'Mail', value: 'Mail' },
                                            { label: 'Phone', value: 'Phone' },
                                            { label: 'LinkedIn', value: 'LinkedIn' },
                                            { label: 'GitHub', value: 'GitHub' },
                                          ]}
                                        />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={20} sm={10}>
                                      <Form.Item
                                        name={[field.name, 'url']}
                                        rules={[{ required: true }]}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input placeholder="https://..." />
                                      </Form.Item>
                                    </Col>
                                    <Col xs={4} sm={2} className="text-right">
                                      <Button
                                        type="text"
                                        danger
                                        icon={<MinusCircleOutlined />}
                                        onClick={() => remove(field.name)}
                                      />
                                    </Col>
                                  </Row>
                                </div>
                              ))}
                              <Button
                                type="dashed"
                                icon={<PlusOutlined />}
                                onClick={() => add({ iconKey: 'GitHub' })}
                                block
                              >
                                Tambah Sosmed
                              </Button>
                            </div>
                          )}
                        </Form.List>
                      </Card>
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'hero',
                label: '3. Hero (ID vs EN)',
                forceRender: true,
                children: (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      {renderHeroColumn('id')}
                    </Col>
                    <Col xs={24} lg={12}>
                      {renderHeroColumn('en')}
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'resume',
                label: '4. Resume PDF (Opsional ID/EN)',
                forceRender: true,
                children: (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      {renderResumeColumn('id')}
                    </Col>
                    <Col xs={24} lg={12}>
                      {renderResumeColumn('en')}
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'sections',
                label: '5. Judul Section & Footer',
                forceRender: true,
                children: (
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      {renderSectionsColumn('id')}
                    </Col>
                    <Col xs={24} lg={12}>
                      {renderSectionsColumn('en')}
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        </Card>

        {can('SITE_PROFILE', 'UPDATE') && (
          <div className="cms-sticky-bar flex flex-wrap items-center justify-between gap-3">
            <Text type="secondary" className="text-xs sm:text-sm">
              Simpan perubahan setelah menyunting versi Indonesia & English agar langsung tayang di portofolio.
            </Text>
            <Space>
              <Button
                onClick={() => {
                  if (initialProfile) {
                    form.setFieldsValue(initialProfile);
                  } else {
                    form.resetFields();
                  }
                }}
              >
                Reset Form
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={saving}
              >
                Simpan Perubahan
              </Button>
            </Space>
          </div>
        )}
      </div>
    </Form>
  );
};
