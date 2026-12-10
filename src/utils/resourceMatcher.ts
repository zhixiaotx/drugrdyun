import type { Monograph, ResourceItem } from '../types/pharma';

const GENERIC_TOKENS = new Set([
  'water',
  'acid',
  'sodium',
  'calcium',
  'magnesium',
  'chloride',
  'hydrochloride',
  'trihydrate',
  'monohydrate',
  'tablets',
  'capsules',
  'injection',
  'powder',
  'solution',
  'oral',
  'ghp',
  'mcc',
  'wfi',
  'usp',
  'ep',
  'bp',
  'jp',
  'chp',
  'ip',
  'iph',
]);

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getDrivePreviewUrl(item: ResourceItem): string | null {
  if (item.platform !== 'Google Drive') return null;
  if (item.fileId && !item.fileId.includes('http') && /^[A-Za-z0-9_-]{10,}$/.test(item.fileId)) {
    return `https://drive.google.com/file/d/${item.fileId}/preview`;
  }
  const match = item.url.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
  if (match) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return null;
}

/**
 * 提取一条中文精编专论对应的精准英文检索词（支持多别名与根词回退，避免命中无关化学品）
 */
export function extractMonographSearchTokens(monograph: Monograph): string[] {
  const rawSegments = monograph.nameEn
    .split(/[\/(),]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 3 && !GENERIC_TOKENS.has(s));

  const tokens: string[] = [];
  for (const seg of rawSegments) {
    if (!tokens.includes(seg)) tokens.push(seg);
  }

  // 对三水合物/钙盐/钠盐等长命名提取核心 INN 词根（例如 atorvastatin calcium trihydrate -> atorvastatin）
  const firstSegment = rawSegments[0] || '';
  const words = firstSegment.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const firstWord = words[0];
    if (firstWord.length >= 5 && !GENERIC_TOKENS.has(firstWord) && !tokens.includes(firstWord)) {
      tokens.push(firstWord);
    }
  }

  // 去除过宽的单项词覆盖（如果已有复合精准短语如 magnesium stearate，无需拆成 magnesium）
  return tokens.filter((t) => !GENERIC_TOKENS.has(t));
}

/**
 * 构造用于 /api/resources 的 OR 检索表达式（以 | 分隔多个英文药名别名）
 */
export function buildMonographResourceQuery(monograph: Monograph): string {
  const tokens = extractMonographSearchTokens(monograph);
  // 若已有精确多词短语，保留前 2 个核心短语或词根组合
  if (tokens.length === 0) return monograph.nameEn;
  const fullPhrases = tokens.filter((t) => t.includes(' '));
  const specificRoots = tokens.filter((t) => !t.includes(' '));
  const combined = [...new Set([...fullPhrases, ...specificRoots])].slice(0, 3);
  return combined.join(' | ');
}

/**
 * 判断用户输入是否为中文药名或 CAS 号，若是则自动关联到对应精编专论并返回增强的英文搜索表达式
 */
export function resolveUnifiedResourceQuery(
  rawQuery: string,
  monographs: Monograph[],
): {
  apiQuery: string;
  matchedMonographs: Monograph[];
  expandedHint: string | null;
} {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { apiQuery: '', matchedMonographs: [], expandedHint: null };
  }

  const lower = trimmed.toLowerCase();
  const directMatches = monographs.filter(
    (m) =>
      m.nameCn.toLowerCase().includes(lower) ||
      m.nameEn.toLowerCase().includes(lower) ||
      m.casNumber.toLowerCase() === lower ||
      m.chapterCode.toLowerCase().includes(lower),
  );

  // 如果包含中文字符或标准 CAS 格式，且命中了精编专论，则自动把英文通用名并入全库资源查询
  const hasChineseOrCas = /[\u4e00-\u9fa5]/.test(trimmed) || /^\d{2,7}-\d{2}-\d$/.test(trimmed);
  if (hasChineseOrCas && directMatches.length > 0) {
    const expandedTokens = directMatches
      .slice(0, 3)
      .flatMap((m) => extractMonographSearchTokens(m).slice(0, 2));
    const uniqueTokens = [...new Set(expandedTokens)];
    if (uniqueTokens.length > 0) {
      return {
        apiQuery: uniqueTokens.join(' | '),
        matchedMonographs: directMatches,
        expandedHint: uniqueTokens.join(' / '),
      };
    }
  }

  return {
    apiQuery: trimmed,
    matchedMonographs: directMatches,
    expandedHint: null,
  };
}

/**
 * 反向匹配：为资源文库中的某条英文 PDF 记录查找对应的精编中文药典专论
 */
export function findLinkedMonographForResource(
  item: ResourceItem,
  monographs: Monograph[],
): Monograph | null {
  const hay = item.name.toLowerCase();
  for (const m of monographs) {
    const tokens = extractMonographSearchTokens(m);
    for (const token of tokens) {
      if (token.length >= 6 && hay.includes(token)) {
        return m;
      }
    }
  }
  return null;
}
