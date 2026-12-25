import { DeleteOutlined, PictureOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Image, Input, Space, Tag, Upload, message } from 'antd';
import {
  clearPendingUpload,
  isPendingUpload,
  registerPendingUpload,
} from '../utils/pendingUploads';

type UploadFolder = 'profile' | 'projects' | 'skills' | 'certificates' | 'companies';

interface ImageUploadFieldProps {
  value?: string | null;
  onChange?: (value: string | null) => void;
  folder: UploadFolder;
  placeholder?: string;
  allowEmptyInput?: boolean;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const isSvgFile = (file: File) =>
  file.type === 'image/svg+xml' || /\.svg$/i.test(file.name);

export const ImageUploadField = ({
  value,
  onChange,
  folder,
  placeholder = 'https://... atau upload gambar (PNG/JPG/WebP/GIF/SVG)',
}: ImageUploadFieldProps) => {
  const pending = isPendingUpload(value);

  const isPreviewableImage = Boolean(
    value &&
      (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value) ||
        value.includes('/storage/v1/object/public/') ||
        value.startsWith('data:image/') ||
        value.startsWith('blob:')),
  );

  const isVectorOrIcon =
    folder === 'skills' ||
    folder === 'companies' ||
    Boolean(value && (/\.svg(\?.*)?$/i.test(value) || value.startsWith('data:image/svg+xml')));

  const handleClear = () => {
    clearPendingUpload(value);
    onChange?.(null);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        {isPreviewableImage ? (
          <div className="w-16 h-16 border border-slate-200 rounded-md p-1 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
            <Image
              src={value ?? undefined}
              alt="Preview"
              width={56}
              height={56}
              style={{
                objectFit: isVectorOrIcon ? 'contain' : 'cover',
                borderRadius: 4,
              }}
              fallback=""
            />
          </div>
        ) : (
          <div className="w-16 h-16 border border-dashed border-slate-300 rounded-md bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
            <PictureOutlined style={{ fontSize: 22 }} />
          </div>
        )}

        <Space direction="vertical" size={6} style={{ flex: 1, minWidth: 200 }}>
          <Space wrap>
            <Upload
              showUploadList={false}
              accept=".jpg,.jpeg,.png,.webp,.gif,.svg,image/svg+xml"
              beforeUpload={(file) => {
                if (!ALLOWED_MIME.has(file.type) && !isSvgFile(file)) {
                  message.warning('Format harus JPEG, PNG, WebP, GIF, atau SVG.');
                  return Upload.LIST_IGNORE;
                }
                if (file.size <= 0 || file.size > MAX_BYTES) {
                  message.warning('Ukuran maksimal gambar 5 MB.');
                  return Upload.LIST_IGNORE;
                }

                const normalizedFile =
                  isSvgFile(file) && file.type !== 'image/svg+xml'
                    ? new File([file], file.name, { type: 'image/svg+xml' })
                    : file;

                clearPendingUpload(value);
                const previewUrl = registerPendingUpload(normalizedFile, folder);
                onChange?.(previewUrl);
                return false;
              }}
            >
              <Button icon={<UploadOutlined />}>Upload</Button>
            </Upload>

            {pending && (
              <Tag color="gold" style={{ margin: 0 }}>
                Pratinjau — belum disimpan
              </Tag>
            )}

            {value && (
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleClear}
              >
                Hapus
              </Button>
            )}
          </Space>

          <Input
            value={pending ? '' : (value ?? '')}
            onChange={(e) => {
              clearPendingUpload(value);
              onChange?.(e.target.value || null);
            }}
            placeholder={
              pending
                ? 'Gambar siap diunggah saat kamu klik Simpan'
                : placeholder
            }
            allowClear
          />
        </Space>
      </div>
    </div>
  );
};
