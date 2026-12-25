import { cmsApi } from '../services/api';

type UploadFolder = 'profile' | 'projects' | 'skills' | 'certificates' | 'companies';

const pendingUploads = new Map<string, { file: File; folder: UploadFolder }>();

export function registerPendingUpload(file: File, folder: UploadFolder): string {
  const previewUrl = URL.createObjectURL(file);
  pendingUploads.set(previewUrl, { file, folder });
  return previewUrl;
}

export function isPendingUpload(value?: string | null): boolean {
  return Boolean(value && pendingUploads.has(value));
}

export function clearPendingUpload(previewUrl?: string | null): void {
  if (!previewUrl || !pendingUploads.has(previewUrl)) return;
  pendingUploads.delete(previewUrl);
  try {
    URL.revokeObjectURL(previewUrl);
  } catch {
    // Ignore revoke failures
  }
}

export async function resolvePendingUpload(
  value?: string | null,
): Promise<string | undefined> {
  if (!value) return value ?? undefined;
  const entry = pendingUploads.get(value);
  if (!entry) return value;

  const res = await cmsApi.uploadImage(entry.file, entry.folder);
  clearPendingUpload(value);
  return res.url;
}
