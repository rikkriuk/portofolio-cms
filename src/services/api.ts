import type {
  AnalyticsSummaryResponse,
  CmsUser,
  ContactInquiry,
  ContactStatus,
  DashboardStats,
  ManagedUserItem,
  PaginatedResult,
  PermissionMap,
  PortfolioCertificate,
  PortfolioEducation,
  PortfolioExperience,
  PortfolioProject,
  PortfolioSkill,
  PrivateLetterDetail,
  RoleItem,
  SiteProfile,
  UpdatePrivateLetterPayload,
} from '../types';

const STORAGE_KEY = 'rikkriuk_cms_session_v1';

export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: CmsUser;
}

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3002'
).replace(/\/+$/, '');

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession | null) {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

let refreshPromise: Promise<StoredSession | null> | null = null;
let onForceLogout: (() => void) | null = null;

export function registerLogoutHandler(cb: () => void) {
  onForceLogout = cb;
}

async function rotateRefreshToken(
  session: StoredSession,
): Promise<StoredSession | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/v1/auth/cms/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const updated: StoredSession = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: {
          ...session.user,
          permissions: data.permissions ?? session.user.permissions,
        },
      };
      saveSession(updated);
      return updated;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const session = loadSession();
  const headers = new Headers(options.headers);
  if (
    !headers.has('Content-Type') &&
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retry && session?.refreshToken) {
    const refreshed = await rotateRefreshToken(session);
    if (refreshed) {
      return apiRequest<T>(path, options, false);
    }
    saveSession(null);
    onForceLogout?.();
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    const rawMsg = errBody?.message;
    const msg = Array.isArray(rawMsg)
      ? rawMsg[0]
      : typeof rawMsg === 'string'
        ? rawMsg
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function toQuery(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') {
      sp.set(k, String(v));
    }
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}

function createResourceApi<T, CreateDto = Partial<T>, UpdateDto = Partial<T>>(
  basePath: string,
) {
  return {
    list: (params: Record<string, string | number | undefined> = {}) =>
      apiRequest<PaginatedResult<T>>(`${basePath}${toQuery(params)}`),
    detail: (id: string) => apiRequest<T>(`${basePath}/${id}`),
    create: (payload: CreateDto) =>
      apiRequest<T>(basePath, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: string, payload: UpdateDto) =>
      apiRequest<T>(`${basePath}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      apiRequest<{ message: string }>(`${basePath}/${id}`, {
        method: 'DELETE',
      }),
  };
}

export const cmsApi = {
  auth: {
    loginCms: async (email: string, password: string) => {
      const res = await apiRequest<{
        user: CmsUser;
        accessToken: string;
        refreshToken: string;
      }>('/v1/auth/cms/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const session: StoredSession = {
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      };
      saveSession(session);
      return session;
    },
    me: () => apiRequest<CmsUser>('/v1/auth/profile'),
    changePassword: (currentPassword: string, newPassword: string) =>
      apiRequest<{ message: string; accessToken: string; refreshToken: string }>(
        '/v1/auth/change-password',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        },
      ),
  },
  dashboard: {
    stats: () => apiRequest<DashboardStats>('/v1/cms/dashboard/stats'),
  },
  analytics: {
    summary: (days: 7 | 30 | 90 = 30) =>
      apiRequest<AnalyticsSummaryResponse>(`/v1/cms/analytics?days=${days}`),
  },
  profile: {
    get: () => apiRequest<SiteProfile>('/v1/cms/profile'),
    update: (payload: Partial<SiteProfile>) =>
      apiRequest<SiteProfile>('/v1/cms/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },
  uploadImage: (
    file: File,
    folder: 'profile' | 'projects' | 'skills' | 'certificates' | 'companies' = 'profile',
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest<{ url: string }>(`/v1/cms/upload/image?folder=${folder}`, {
      method: 'POST',
      body: formData,
    });
  },
  skills: createResourceApi<PortfolioSkill>('/v1/cms/skills'),
  projects: createResourceApi<PortfolioProject>('/v1/cms/projects'),
  experiences: createResourceApi<PortfolioExperience>('/v1/cms/experiences'),
  educations: createResourceApi<PortfolioEducation>('/v1/cms/educations'),
  certificates: createResourceApi<PortfolioCertificate>('/v1/cms/certificates'),
  contacts: {
    list: (params: Record<string, string | number | undefined> = {}) =>
      apiRequest<PaginatedResult<ContactInquiry>>(`/v1/contact${toQuery(params)}`),
    updateStatus: (id: string, status: ContactStatus) =>
      apiRequest<ContactInquiry>(`/v1/contact/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    remove: (id: string) =>
      apiRequest<{ message: string }>(`/v1/contact/${id}`, {
        method: 'DELETE',
      }),
  },
  users: createResourceApi<ManagedUserItem>('/v1/users'),
  roles: createResourceApi<RoleItem>('/v1/roles'),
  letters: {
    getDefault: () => apiRequest<PrivateLetterDetail>('/v1/cms/letters/default'),
    updateDefault: (payload: UpdatePrivateLetterPayload) =>
      apiRequest<PrivateLetterDetail>('/v1/cms/letters/default', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    revokeDefault: () =>
      apiRequest<{ ok: boolean; tokenVersion: number }>(
        '/v1/cms/letters/default/revoke',
        { method: 'POST' },
      ),
    uploadAudio: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return apiRequest<{ ok: boolean; audioFilename: string; hasAudio: boolean }>(
        '/v1/cms/letters/default/audio',
        {
          method: 'POST',
          body: formData,
        },
      );
    },
    fetchAudioBlobUrl: async (retry = true): Promise<string> => {
      const session = loadSession();
      const headers = new Headers();
      if (session?.accessToken) {
        headers.set('Authorization', `Bearer ${session.accessToken}`);
      }
      const res = await fetch(`${API_BASE_URL}/v1/cms/letters/default/audio`, {
        headers,
      });
      if (res.status === 401 && retry && session?.refreshToken) {
        const refreshed = await rotateRefreshToken(session);
        if (refreshed) {
          return cmsApi.letters.fetchAudioBlobUrl(false);
        }
        saveSession(null);
        onForceLogout?.();
      }
      if (!res.ok) {
        throw new Error(`Gagal memuat audio (${res.status})`);
      }
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    },
  },
};

export function hasPermission(
  permissions: PermissionMap | undefined,
  resource: string,
  action: string,
): boolean {
  if (!permissions) return false;
  return Boolean(permissions[resource]?.includes(action));
}
