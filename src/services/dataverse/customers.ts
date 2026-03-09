import { Customer, User } from '../../types';
import { dvGetPage } from './httpClient';

export type CrdfdCustomerRow = {
  crdfd_customerid?: string;
  crdfd_name?: string;
  cr1bb_loaicuahang?: string;
  'cr1bb_loaicuahang@OData.Community.Display.V1.FormattedValue'?: string;
  cr44a_st?: string;
  _crdfd_tinhthanh_value?: string;
  '_crdfd_tinhthanh_value@OData.Community.Display.V1.FormattedValue'?: string;
  _crdfd_quanhuyen_value?: string;
  '_crdfd_quanhuyen_value@OData.Community.Display.V1.FormattedValue'?: string;
  crdfd_address?: string;
  crdfd_mst?: string;
  crdfd_wecare_rewards?: string | number;
  crdfd_trangthaicskh?: string | number;
  'crdfd_trangthaicskh@OData.Community.Display.V1.FormattedValue'?: string;
  crdfd_nganhnghe?: string | number;
  crdfd_nganhnghetext?: string;
  'crdfd_nganhnghe@OData.Community.Display.V1.FormattedValue'?: string;
  crdfd_toaoxacminh?: string | boolean | null;
  cr1bb_nhanviensaletext?: string;
};

const CUSTOMER_LIST_COLUMNS = [
  'crdfd_customerid',
  'crdfd_name',
  'cr1bb_loaicuahang',
  'cr44a_st',
  '_crdfd_tinhthanh_value',
  '_crdfd_quanhuyen_value',
  'crdfd_address',
  'crdfd_mst',
  'crdfd_wecare_rewards',
  'crdfd_trangthaicskh',
  'crdfd_nganhnghe',
  'crdfd_nganhnghetext',
  'crdfd_toaoxacminh',
  'cr1bb_nhanviensaletext',
].join(',');

const CUSTOMER_SCOPE_CACHE_TTL_MS = 2 * 60 * 1000;
const CUSTOMER_SCOPE_PAGE_SIZE = 200;
const RETAIL_INDUSTRY_EXACT_TEXT = '5. Shop bán lẻ';
const STOPPED_CARE_EXACT_TEXT = 'Ngừng chăm sóc';

export type CustomerScopeFetchOptions = {
  // Backward-compat only. Scope filtering is handled in buildScopedCustomers.
  ownerSaleNames?: string[];
  cacheKey?: string;
  forceRefresh?: boolean;
  pageSize?: number;
  fetchAll?: boolean;
};

type CustomerRowsCacheEntry = {
  fetchedAt: number;
  rows: CrdfdCustomerRow[];
  isComplete: boolean;
  pendingRefs: string[];
  seedRowsRaw: CrdfdCustomerRow[];
};

export type CustomerCacheResult = {
  rows: CrdfdCustomerRow[];
  isComplete: boolean;
  backgroundPromise?: Promise<CrdfdCustomerRow[]>;
};

export type CustomersPagedResult = {
  rows: CrdfdCustomerRow[];
  seedRowsRaw: CrdfdCustomerRow[];
  pendingRefs: string[];
};

const customerRowsCache = new Map<string, CustomerRowsCacheEntry>();
const customerRowsInFlight = new Map<string, Promise<CrdfdCustomerRow[]>>();

function normalizeCompare(input?: string): string {
  if (!input) return '';
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

function normalizeToken(input?: string): string {
  return normalizeCompare(input).replace(/[^a-z0-9]/g, '');
}

function buildCustomersQuery(pageSize?: number): string {
  const params = new URLSearchParams({
    $select: CUSTOMER_LIST_COLUMNS,
  });
  if (typeof pageSize === 'number' && Number.isFinite(pageSize) && pageSize > 0) {
    params.set('$top', String(Math.floor(pageSize)));
  }
  return `crdfd_customers?${params.toString()}`;
}

function uniqueRowsByCustomerId(rows: CrdfdCustomerRow[]): CrdfdCustomerRow[] {
  const seen = new Set<string>();
  const unique: CrdfdCustomerRow[] = [];
  rows.forEach((row) => {
    const key = String(row.crdfd_customerid || '').trim();
    if (!key || !seen.has(key)) {
      if (key) seen.add(key);
      unique.push(row);
    }
  });
  return unique;
}

async function fetchRowsByRefs(refs: string[]): Promise<{ rows: CrdfdCustomerRow[]; nextRefs: string[] }> {
  if (refs.length === 0) {
    return { rows: [], nextRefs: [] };
  }

  const pages = await Promise.all(refs.map((ref) => dvGetPage<CrdfdCustomerRow>(ref)));
  return {
    rows: pages.flatMap((page) => page.rows || []),
    nextRefs: pages
      .map((page) => page.nextLink)
      .filter((nextLink): nextLink is string => Boolean(nextLink)),
  };
}

async function fetchRemainingRows(nextRefs: string[]): Promise<CrdfdCustomerRow[]> {
  const collectedRows: CrdfdCustomerRow[] = [];
  let refs = nextRefs;

  while (refs.length > 0) {
    const pageBatch = await fetchRowsByRefs(refs);
    if (pageBatch.rows.length > 0) {
      collectedRows.push(...pageBatch.rows);
    }
    refs = pageBatch.nextRefs;
  }

  return collectedRows;
}

const RETAIL_INDUSTRY_EXACT_TOKEN = normalizeToken(RETAIL_INDUSTRY_EXACT_TEXT);
const STOPPED_CARE_EXACT_TOKEN = normalizeToken(STOPPED_CARE_EXACT_TEXT);
const RETAIL_INDUSTRY_ALT_TOKEN = normalizeToken('Shop bán lẻ');

type IndustryTokens = {
  textToken: string;
  formattedToken: string;
  rawToken: string;
};

function getIndustryTokens(row: CrdfdCustomerRow): IndustryTokens {
  const textToken = normalizeToken(row.crdfd_nganhnghetext);
  const formattedToken = normalizeToken(row['crdfd_nganhnghe@OData.Community.Display.V1.FormattedValue']);
  const rawToken =
    typeof row.crdfd_nganhnghe === 'string' || typeof row.crdfd_nganhnghe === 'number'
      ? normalizeToken(String(row.crdfd_nganhnghe))
      : '';

  return {
    textToken,
    formattedToken,
    rawToken,
  };
}

function hasIndustryMetadata(tokens: IndustryTokens): boolean {
  return Boolean(tokens.textToken || tokens.formattedToken || tokens.rawToken);
}

function isRetailIndustry(tokens: IndustryTokens): boolean {
  const hasRetailKeyword =
    tokens.textToken.includes(RETAIL_INDUSTRY_ALT_TOKEN) ||
    tokens.formattedToken.includes(RETAIL_INDUSTRY_ALT_TOKEN);

  return (
    tokens.textToken === RETAIL_INDUSTRY_EXACT_TOKEN ||
    tokens.formattedToken === RETAIL_INDUSTRY_EXACT_TOKEN ||
    tokens.rawToken === '5' ||
    hasRetailKeyword
  );
}

function applyCustomerFilters(rows: CrdfdCustomerRow[]): CrdfdCustomerRow[] {
  const hasAnyIndustryMetadata = rows.some((row) => hasIndustryMetadata(getIndustryTokens(row)));

  return rows.filter((row) => {
    const statusFormatted = row['crdfd_trangthaicskh@OData.Community.Display.V1.FormattedValue'];
    const statusRaw =
      typeof row.crdfd_trangthaicskh === 'string' || typeof row.crdfd_trangthaicskh === 'number'
        ? String(row.crdfd_trangthaicskh)
        : '';
    const industryTokens = getIndustryTokens(row);
    const statusFormattedToken = normalizeToken(statusFormatted);
    const statusRawToken = normalizeToken(statusRaw);
    const isStoppedCare =
      statusFormattedToken === STOPPED_CARE_EXACT_TOKEN ||
      statusRawToken === STOPPED_CARE_EXACT_TOKEN ||
      statusFormattedToken.includes(STOPPED_CARE_EXACT_TOKEN);

    if (isStoppedCare) {
      return false;
    }

    if (!hasAnyIndustryMetadata) {
      // Fallback for environments where industry columns are not returned.
      return true;
    }

    return isRetailIndustry(industryTokens);
  });
}

function isValidLatitude(value: number): boolean {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

function isValidLongitude(value: number): boolean {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

function parseCustomerCoordinates(value: unknown): { lat: number; lng: number } | undefined {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return undefined;
  }

  const text = String(value).trim();
  if (!text) return undefined;

  const parts = text.match(/-?\d+(?:\.\d+)?/g);
  if (!parts || parts.length < 2) return undefined;

  const first = Number(parts[0]);
  const second = Number(parts[1]);
  if (!Number.isFinite(first) || !Number.isFinite(second)) return undefined;

  if (isValidLatitude(first) && isValidLongitude(second)) {
    return { lat: first, lng: second };
  }

  // Some sources store coordinates as lng,lat. Swap when detected.
  if (isValidLongitude(first) && isValidLatitude(second)) {
    return { lat: second, lng: first };
  }

  return undefined;
}

export async function fetchCrdfdCustomersPaged(options: CustomerScopeFetchOptions): Promise<CustomersPagedResult> {
  const pageSize = Math.max(50, options.pageSize ?? CUSTOMER_SCOPE_PAGE_SIZE);
  const initialQueryRefs = [buildCustomersQuery(pageSize)];
  const firstBatch = await fetchRowsByRefs(initialQueryRefs);
  const seedRowsRaw = uniqueRowsByCustomerId(firstBatch.rows);
  const rows = applyCustomerFilters(seedRowsRaw);

  return {
    rows,
    seedRowsRaw,
    pendingRefs: firstBatch.nextRefs,
  };
}

export async function fetchAllCrdfdCustomers(options: CustomerScopeFetchOptions): Promise<CrdfdCustomerRow[]> {
  const firstBatch = await fetchRowsByRefs([buildCustomersQuery()]);
  const seedRowsRaw = uniqueRowsByCustomerId(firstBatch.rows);
  if (firstBatch.nextRefs.length === 0) {
    return applyCustomerFilters(seedRowsRaw);
  }
  const remainingRowsRaw = await fetchRemainingRows(firstBatch.nextRefs);
  const mergedRows = uniqueRowsByCustomerId([...seedRowsRaw, ...remainingRowsRaw]);
  return applyCustomerFilters(mergedRows);
}

function isCacheFresh(entry: CustomerRowsCacheEntry | undefined): entry is CustomerRowsCacheEntry {
  if (!entry) return false;
  return Date.now() - entry.fetchedAt < CUSTOMER_SCOPE_CACHE_TTL_MS;
}

function ensureBackgroundFullLoad(
  cacheKey: string,
  seedRowsRaw: CrdfdCustomerRow[],
  pendingRefs: string[],
): Promise<CrdfdCustomerRow[]> {
  const existingInFlight = customerRowsInFlight.get(cacheKey);
  if (existingInFlight) return existingInFlight;

  const backgroundRequest = (async () => {
    const remainingRowsRaw = await fetchRemainingRows(pendingRefs);
    const mergedRows = uniqueRowsByCustomerId([...seedRowsRaw, ...remainingRowsRaw]);
    const fullRows = applyCustomerFilters(mergedRows);
    customerRowsCache.set(cacheKey, {
      fetchedAt: Date.now(),
      rows: fullRows,
      isComplete: true,
      pendingRefs: [],
      seedRowsRaw: mergedRows,
    });
    return fullRows;
  })().finally(() => {
    customerRowsInFlight.delete(cacheKey);
  });

  customerRowsInFlight.set(cacheKey, backgroundRequest);
  return backgroundRequest;
}

export async function getCustomersWithCache(
  options: CustomerScopeFetchOptions = {},
): Promise<CustomerCacheResult> {
  const { forceRefresh = false } = options;
  const pageSize = Math.max(50, options.pageSize ?? CUSTOMER_SCOPE_PAGE_SIZE);
  const fetchAll = options.fetchAll === true;
  const cacheKey = options.cacheKey || `customers|${fetchAll ? 'all' : 'paged'}|${pageSize}`;

  const cached = customerRowsCache.get(cacheKey);
  if (!forceRefresh && isCacheFresh(cached) && (!fetchAll || cached.isComplete)) {
    if (cached.isComplete) {
      return { rows: cached.rows, isComplete: true };
    }

    const backgroundPromise = ensureBackgroundFullLoad(cacheKey, cached.seedRowsRaw, cached.pendingRefs);
    return {
      rows: cached.rows,
      isComplete: false,
      backgroundPromise,
    };
  }

  if (fetchAll) {
    const rows = await fetchAllCrdfdCustomers(options);
    customerRowsCache.set(cacheKey, {
      fetchedAt: Date.now(),
      rows,
      isComplete: true,
      pendingRefs: [],
      seedRowsRaw: rows,
    });
    return { rows, isComplete: true };
  }

  const paged = await fetchCrdfdCustomersPaged({
    ...options,
    pageSize,
  });

  const isComplete = paged.pendingRefs.length === 0;
  customerRowsCache.set(cacheKey, {
    fetchedAt: Date.now(),
    rows: paged.rows,
    isComplete,
    pendingRefs: paged.pendingRefs,
    seedRowsRaw: paged.seedRowsRaw,
  });

  if (isComplete) {
    return { rows: paged.rows, isComplete: true };
  }

  const backgroundPromise = ensureBackgroundFullLoad(cacheKey, paged.seedRowsRaw, paged.pendingRefs);
  return {
    rows: paged.rows,
    isComplete: false,
    backgroundPromise,
  };
}

export async function fetchCrdfdCustomers(options: CustomerScopeFetchOptions = {}): Promise<CrdfdCustomerRow[]> {
  const cachedResult = await getCustomersWithCache(options);
  if (cachedResult.isComplete || !cachedResult.backgroundPromise) {
    return cachedResult.rows;
  }
  return cachedResult.backgroundPromise;
}

export function mapCrdfdRowsToCustomers(rows: CrdfdCustomerRow[], currentUser: User): Customer[] {
  return rows.map((row, index) => {
    const province =
      row['_crdfd_tinhthanh_value@OData.Community.Display.V1.FormattedValue'] ||
      currentUser.provinces[0] ||
      '';
    const district = row['_crdfd_quanhuyen_value@OData.Community.Display.V1.FormattedValue'] || '';

    const tierValue =
      row['cr1bb_loaicuahang@OData.Community.Display.V1.FormattedValue'] ??
      (typeof row.cr1bb_loaicuahang === 'string' ? row.cr1bb_loaicuahang : String(row.cr1bb_loaicuahang ?? '')) ??
      'Regular';
    const coordinates = parseCustomerCoordinates(row.crdfd_toaoxacminh);

    return {
      id: row.crdfd_customerid || `dv_${index}_${Date.now()}`,
      name: row.crdfd_name || '',
      phone: row.cr44a_st || '',
      province,
      district,
      address: row.crdfd_address || '',
      tier: tierValue || 'Regular',
      transaction_status: 'Đang giao dịch' as any,
      care_status: row['crdfd_trangthaicskh@OData.Community.Display.V1.FormattedValue'] || 'Active',
      status: 'Active',
      owner_sale_id: currentUser.id,
      owner_sale_text: row.cr1bb_nhanviensaletext || '',
      geo_lat: coordinates?.lat,
      geo_lng: coordinates?.lng,
      store_type: row.cr1bb_loaicuahang || '',
      tax_code: row.crdfd_mst || '',
      reward_next_period:
        typeof row.crdfd_wecare_rewards === 'string' || typeof row.crdfd_wecare_rewards === 'number'
          ? String(row.crdfd_wecare_rewards)
          : undefined,
      initial_general_info:
        typeof row.crdfd_toaoxacminh === 'boolean'
          ? row.crdfd_toaoxacminh
            ? 'Đã xác minh'
            : 'Chưa xác minh'
          : '',
    };
  });
}
