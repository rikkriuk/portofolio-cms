export type PermissionMap = Record<string, string[]>;

export interface CmsUser {
  id: string;
  email?: string;
  username?: string;
  name?: string;
  firstName?: string | null;
  lastName?: string | null;
  roleId: string;
  roleName?: string;
  isSuperAdmin?: boolean;
  permissions?: PermissionMap;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface DashboardStats {
  techSkills: number;
  toolSkills?: number;
  softSkills: number;
  projects: number;
  experiences: number;
  educations: number;
  certificates: number;
  totalContacts: number;
  newContacts: number;
}

export interface SiteProfile {
  id: string;
  pdfUrl?: string | null;
  general: {
    brandName?: string;
    versionBadge?: string;
    signatureTag?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    profilePhotoUrl?: string;
  };
  hero: {
    id?: Record<string, any>;
    en?: Record<string, any>;
  };
  resume: {
    id?: Record<string, any>;
    en?: Record<string, any>;
  };
  languages: Array<{
    labelId: string;
    labelEn: string;
    variant?: string;
  }>;
  socials: Array<{
    label: string;
    iconKey: string;
    url: string;
  }>;
  sections: {
    id?: Record<string, any>;
    en?: Record<string, any>;
  };
}

export type SkillKind = 'TECH' | 'SOFT' | 'TOOL';

export interface PortfolioSkill {
  id: string;
  kind: SkillKind;
  name: string;
  iconUrl: string | null;
  iconKey: string | null;
  accentBg: string | null;
  showInMarquee: boolean;
  showInArena: boolean;
  titleId: string | null;
  descriptionId: string | null;
  titleEn: string | null;
  descriptionEn: string | null;
  sortOrder: number;
  isActive: boolean;
}

export type ProjectCategory = 'fullstack' | 'frontend' | 'backend';

export interface PortfolioProject {
  id: string;
  slug: string;
  category: ProjectCategory;
  year: string;
  bgColor: string;
  rotate: string;
  colSpan: string;
  artStyle: string;
  thumbnailUrl: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  totalUsers: string | null;
  stack: string[];
  titleId: string;
  badgeLabelId: string;
  descriptionId: string;
  highlightsId: string[];
  titleEn: string;
  badgeLabelEn: string;
  descriptionEn: string;
  highlightsEn: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface ExperienceRole {
  positionId: string;
  nameId: string;
  descriptionId: string;
  positionEn: string;
  nameEn: string;
  descriptionEn: string;
  startAt: number;
  endAt: number;
  isOngoing: boolean;
}

export interface PortfolioExperience {
  id: string;
  companyName: string;
  shortCode: string;
  logoUrl: string | null;
  addressId: string;
  addressEn: string;
  roles: ExperienceRole[];
  sortOrder: number;
  isActive: boolean;
}

export type EducationKind = 'EDUCATION' | 'BOOTCAMP';

export interface PortfolioEducation {
  id: string;
  kind: EducationKind;
  name: string;
  startAt: number | null;
  endAt: number | null;
  isOngoing: boolean;
  periodLabelId: string | null;
  periodLabelEn: string | null;
  location: string;
  serviceById: string | null;
  serviceByEn: string | null;
  degreeOrProgramId: string;
  degreeOrProgramEn: string;
  summaryId: string;
  summaryEn: string;
  highlightsId: string[];
  highlightsEn: string[];
  tagsId: string[];
  tagsEn: string[];
  cardClass: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PortfolioCertificate {
  id: string;
  name: string;
  issuer: string;
  category: string;
  credentialId: string;
  url: string;
  previewEmbedUrl: string | null;
  bg: string;
  sortOrder: number;
  isActive: boolean;
}

export type ContactStatus = 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  description: string | null;
  status: ContactStatus;
  ipAddress: string | null;
  createdAt: string;
}

export interface RoleItem {
  id: string;
  name: string;
  description: string | null;
  permissions: PermissionMap;
  status: 'ACTIVE' | 'INACTIVE';
  isCanDeleted: boolean;
}

export interface ManagedUserItem {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  roleId: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  role?: { id: string; name: string; status: string };
}

export interface PrivateLetterMoment {
  time: string | null;
  paragraphs: string[];
  isClosing?: boolean;
}

export interface PrivateLetterPostmark {
  top: string;
  big: string;
  bottom: string;
}

export interface PrivateLetterSong {
  title: string;
  artist: string;
}

export enum PrivateLetterTheme {
  ROSE_MOON = 'rose-moon',
  MIDNIGHT_VINYL = 'midnight-vinyl',
  BOTANICAL_ATELIER = 'botanical-atelier',
}

export interface PrivateLetterDetail {
  id: string;
  slug: string;
  theme: PrivateLetterTheme;
  isActive: boolean;
  notifyTelegram: boolean;
  hasAccessCode: boolean;
  hasAudio: boolean;
  audioFilename: string | null;
  tokenVersion: number;
  accessCount: number;
  lastAccessedAt: string | null;
  recipientName: string;
  title: string;
  kicker: string;
  stampText: string;
  closingSign: string;
  outroText: string;
  authorInitial: string;
  postmark: PrivateLetterPostmark;
  song: PrivateLetterSong | null;
  moments: PrivateLetterMoment[];
}

export interface UpdatePrivateLetterPayload {
  theme?: PrivateLetterTheme;
  isActive?: boolean;
  notifyTelegram?: boolean;
  recipientName?: string;
  accessCode?: string;
  title?: string;
  kicker?: string;
  stampText?: string;
  closingSign?: string;
  outroText?: string;
  authorInitial?: string;
  postmark?: PrivateLetterPostmark;
  song?: PrivateLetterSong;
  moments?: PrivateLetterMoment[];
}

export interface AnalyticsBreakdownItem {
  label: string;
  count: number;
}

export interface AnalyticsTopTargetItem {
  target: string;
  eventType: string;
  count: number;
}

export interface AnalyticsDailyPoint {
  date: string;
  views: number;
  clicks: number;
  sessions: number;
}

export interface AnalyticsRecentEvent {
  id: string;
  eventType: string;
  target: string | null;
  path: string;
  country: string | null;
  region: string | null;
  city: string | null;
  device: string | null;
  browser: string | null;
  lang: string | null;
  createdAt: string;
}

export interface AnalyticsSummaryResponse {
  days: number;
  rangeStart: string;
  summary: {
    totalViews: number;
    uniqueSessions: number;
    totalClicks: number;
    resumeViews: number;
    resumeDownloads: number;
    contactSubmits: number;
  };
  dailyTrend: AnalyticsDailyPoint[];
  topTargets: AnalyticsTopTargetItem[];
  breakdowns: {
    devices: AnalyticsBreakdownItem[];
    countries: AnalyticsBreakdownItem[];
    cities: AnalyticsBreakdownItem[];
    languages: AnalyticsBreakdownItem[];
    referrers: AnalyticsBreakdownItem[];
  };
  recentEvents: AnalyticsRecentEvent[];
}
