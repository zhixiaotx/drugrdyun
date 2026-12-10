export type CompendiumCode =
  | 'USP-NF'
  | 'BP'
  | 'EP'
  | 'ChP'
  | 'JP'
  | 'IP'
  | 'IPh'
  | 'GHP';

export type MonographCategory =
  | '原料药 (API)'
  | '药用辅料 (Excipient)'
  | '制剂专论 (Dosage Form)'
  | '制药用水 (Pharma Water)'
  | '生物与植物药 (Botanical & Biologics)';

export type ArticleCategory =
  | '质量保证 (QA)'
  | '质量控制 (QC)'
  | '微生物学 (Microbiology)'
  | '验证管理 (Validation)'
  | '色谱分析 (Chromatography)'
  | '生产与洁净 (Production & Cleaning)'
  | '法规与指南 (Regulatory)'
  | '制剂通论 (Pharmaceutics)';

export type PublishStatus = 'published' | 'draft';

export interface Monograph {
  id: string;
  nameCn: string;
  nameEn: string;
  casNumber: string;
  molecularFormula: string;
  molecularWeight: string;
  category: MonographCategory;
  compendia: CompendiumCode[];
  edition: string;
  chapterCode: string;
  definition: string;
  appearance: string;
  identification: string[];
  assaySpec: string;
  impurityLimits: string;
  microbialLimits: string;
  storage: string;
  relatedChapters: string[];
  status: PublishStatus;
  updatedAt: string;
  views: number;
}

export interface ArticleSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface Article {
  id: string;
  title: string;
  sopCode: string;
  category: ArticleCategory;
  department: string;
  regulatoryBasis: string;
  summary: string;
  readMinutes: number;
  sections: ArticleSection[];
  keywords: string[];
  status: PublishStatus;
  publishedAt: string;
  updatedAt: string;
  views: number;
}

export type CalculatorCategory =
  | '生产与工艺计算'
  | '设备产能计算'
  | '制剂与剂型处方'
  | '质控与稳定性';

export interface CalculatorConfig {
  id: string;
  name: string;
  category: CalculatorCategory;
  formulaSummary: string;
  standardBasis: string;
  defaultLimitLabel: string;
  thresholdValue: number;
  enabled: boolean;
  notes: string;
}

export interface CalculationLog {
  id: string;
  calculatorId: string;
  calculatorName: string;
  inputsSummary: string;
  resultSummary: string;
  statusTag: string;
  createdAt: string;
}

export type InquiryStatus = 'pending' | 'in_progress' | 'resolved';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  organization: string;
  topic: '专论收录申请' | 'SOP/法规咨询' | '计算工具建议' | '技术合作反馈';
  message: string;
  status: InquiryStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface PharmaDatabase {
  monographs: Monograph[];
  articles: Article[];
  calculators: CalculatorConfig[];
  calculationLogs: CalculationLog[];
  inquiries: Inquiry[];
  adminUsername?: string | null;
  adminCredentialHash: string | null;
}

export interface ResourceItem {
  id: string;
  name: string;
  category: string;
  compendium: string;
  version: string;
  format: string;
  platform: string;
  fileId: string;
  url: string;
  urlVariants?: string[];
}

export interface ResourcesSummary {
  totalResources: number;
  categories: Record<string, number>;
  compendia: Record<string, number>;
  platforms: Record<string, number>;
  cleanedAt?: string;
}

export interface ResourcesQueryResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  items: ResourceItem[];
  summary: ResourcesSummary;
}

export interface OverviewStats {
  totalMonographs: number;
  publishedMonographs: number;
  totalArticles: number;
  publishedArticles: number;
  enabledCalculators: number;
  totalCalculationsLogged: number;
  pendingInquiries: number;
  totalResources: number;
  resourceCategories: Record<string, number>;
  resourceCompendia: Record<string, number>;
  compendiaDistribution: { code: CompendiumCode; label: string; edition: string; count: number }[];
  categoryDistribution: { category: ArticleCategory; count: number }[];
}
