import {
  AppstoreOutlined,
  CheckCircleFilled,
  LockOutlined,
  LoginOutlined,
  MailOutlined,
} from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;

const FEATURES = [
  'Editor bilingual (Indonesia & English) terintegrasi penuh',
  'Upload gambar & sertifikat langsung ke Supabase Storage',
  'Autentikasi & manajemen akses RBAC oleh @rikkriuk/libs-auth',
  'Perubahan langsung tayang di website portofolio publik',
];

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    setErrorMsg('');
    try {
      await login(values.email, values.password);
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]">
      <div className="hidden lg:flex lg:col-span-5 bg-[#0F172A] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(#94A3B8 1.25px, transparent 1.25px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFE066] text-[#0F172A] flex items-center justify-center text-lg font-black shadow-[3px_3px_0_0_#4F46E5]">
            <AppstoreOutlined />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight">RIKKRIUK CMS</div>
            <div className="text-xs text-indigo-300 font-mono-cms">PORTFOLIO STUDIO</div>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            Admin Control Center
          </div>
          <h1 className="text-3xl font-extrabold leading-snug tracking-tight m-0">
            Kelola seluruh konten portofolio dalam satu tempat.
          </h1>
          <div className="space-y-3 pt-2">
            {FEATURES.map((feat) => (
              <div key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircleFilled className="text-emerald-400 mt-1 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 font-mono-cms">
          POWERED BY @RIKKRIUK/LIBS-AUTH & SUPABASE STORAGE
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md cms-card p-2 sm:p-4">
          <div className="mb-6 space-y-1.5">
            <div className="flex items-center gap-2 lg:hidden mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#FFE066] text-[#0F172A] flex items-center justify-center font-black">
                <AppstoreOutlined />
              </div>
              <span className="font-extrabold text-sm text-slate-900">RIKKRIUK CMS</span>
            </div>
            <Title level={3} style={{ margin: 0, letterSpacing: '-0.02em' }}>
              Selamat Datang Kembali
            </Title>
            <Text type="secondary" className="text-sm block">
              Masuk dengan akun Super Admin atau Editor Anda untuk mulai menyunting konten.
            </Text>
          </div>

          {errorMsg && (
            <Alert
              type="error"
              message={errorMsg}
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Form layout="vertical" onFinish={handleFinish} size="large" requiredMark={false}>
            <Form.Item
              label={<span className="font-semibold text-slate-700">Email Admin</span>}
              name="email"
              rules={[
                { required: true, message: 'Email wajib diisi' },
                { type: 'email', message: 'Format email tidak valid' },
              ]}
            >
              <Input
                autoFocus
                prefix={<MailOutlined className="text-slate-400" />}
                placeholder="rikiridwan949@gmail.com"
              />
            </Form.Item>

            <Form.Item
              label={<span className="font-semibold text-slate-700">Password</span>}
              name="password"
              rules={[{ required: true, message: 'Password wajib diisi' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400" />}
                placeholder="Masukkan password Anda"
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              icon={<LoginOutlined />}
              block
              style={{ height: 44, marginTop: 4 }}
            >
              Masuk ke Dashboard CMS
            </Button>
          </Form>
        </Card>
      </div>
    </div>
  );
};
