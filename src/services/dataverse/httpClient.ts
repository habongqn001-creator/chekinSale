import { getToken } from '../auth/microsoftAuth';

const DATAVERSE_BASE_URL = 'https://wecare-ii.crm5.dynamics.com/api/data/v9.2';

async function buildHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  return {
    Authorization: `Bearer ${await getToken()}`,
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Prefer: 'odata.include-annotations="*"',
    ...extra,
  };
}

function toAbsoluteDataverseUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${DATAVERSE_BASE_URL}/${pathOrUrl}`;
}

export async function dvGet<T>(path: string): Promise<T> {
  const response = await fetch(toAbsoluteDataverseUrl(path), {
    method: 'GET',
    headers: await buildHeaders(),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Dataverse GET failed (${response.status}): ${errorBody}`);
  }

  return response.json() as Promise<T>;
}

type ODataListPage<T> = {
  value?: T[];
  '@odata.nextLink'?: string;
};

export async function dvGetAll<T>(path: string): Promise<T[]> {
  const all: T[] = [];
  let nextUrl: string | undefined = toAbsoluteDataverseUrl(path);

  while (nextUrl) {
    const page = await dvGetPage<T>(nextUrl);
    if (Array.isArray(page.rows)) {
      all.push(...page.rows);
    }
    nextUrl = page.nextLink || undefined;
  }

  return all;
}

export async function dvGetPage<T>(pathOrUrl: string): Promise<{ rows: T[]; nextLink?: string }> {
  const response = await fetch(toAbsoluteDataverseUrl(pathOrUrl), {
    method: 'GET',
    headers: await buildHeaders(),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Dataverse GET failed (${response.status}): ${errorBody}`);
  }

  const page = (await response.json()) as ODataListPage<T>;
  return {
    rows: Array.isArray(page.value) ? page.value : [],
    nextLink: page['@odata.nextLink'] || undefined,
  };
}

function extractGuid(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const match = value.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
  return match ? match[0] : undefined;
}

function extractEntityIdFromBody(body: unknown): string | undefined {
  if (!body || typeof body !== 'object') return undefined;
  const record = body as Record<string, unknown>;
  const direct = extractGuid(record.id);
  if (direct) return direct;

  const keys = Object.keys(record);
  for (const key of keys) {
    if (!key.toLowerCase().endsWith('id')) continue;
    const maybeGuid = extractGuid(record[key]);
    if (maybeGuid) return maybeGuid;
  }
  return undefined;
}

export async function dvCreate<TResponse = Record<string, unknown>>(
  path: string,
  payload: Record<string, unknown>,
): Promise<{ id?: string; data?: TResponse }> {
  const response = await fetch(toAbsoluteDataverseUrl(path), {
    method: 'POST',
    headers: await buildHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Dataverse POST failed (${response.status}): ${errorBody}`);
  }

  let data: TResponse | undefined;
  try {
    data = (await response.json()) as TResponse;
  } catch {
    data = undefined;
  }

  const entityIdHeader = response.headers.get('OData-EntityId') || response.headers.get('odata-entityid');
  const entityId = extractGuid(entityIdHeader) || extractEntityIdFromBody(data);

  return {
    id: entityId,
    data,
  };
}

export async function dvUpdate(path: string, payload: Record<string, unknown>): Promise<void> {
  const response = await fetch(toAbsoluteDataverseUrl(path), {
    method: 'PATCH',
    headers: await buildHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Dataverse PATCH failed (${response.status}): ${errorBody}`);
  }
}
