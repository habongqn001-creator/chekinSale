/**
 * Microsoft OAuth2 Implicit Flow helper for Dynamics token acquisition.
 * No backend exchange in this file.
 */

export interface UserInfo {
  id: string;
  role: 'SALE' | 'SUP';
  provinces: string[];
  name?: string;
  username: string;
  email?: string;
  position?: string;
  department?: string;
}

export interface AuthResult {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
  user: UserInfo;
}

const DYNAMICS_RESOURCE = 'https://wecare-ii.crm5.dynamics.com/';
const TOKEN_STORAGE_KEY = 'dynamics_access_token';
const TOKEN_EXPIRY_KEY = 'dynamics_token_expiry';
const USER_INFO_KEY = 'dynamics_user_info';
const DEFAULT_SALE_PROVINCES = ['KhanhHoa'];
const DEFAULT_SUP_PROVINCES = ['KhanhHoa', 'BinhDinh'];

function getOrigin(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin;
}

function getClientId(origin: string): string {
  if (origin === 'https://supplier-invoice-matching-tool-573735243623.us-west1.run.app') {
    return '6fba5a54-1729-4c41-b444-8992ae22c909';
  }
  return '51f81489-12ee-4a9e-aaae-a2591f45987d';
}

const base64UrlToBase64 = (base64url: string): string => {
  let base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padding = base64.length % 4;
  if (padding > 0) {
    base64 += '='.repeat(4 - padding);
  }
  return base64;
};

function normalizeRole(input: unknown): 'SALE' | 'SUP' | null {
  if (typeof input !== 'string') return null;
  const v = input.trim().toUpperCase();
  if (v.includes('SUP')) return 'SUP';
  if (v.includes('SALE')) return 'SALE';
  if (v.includes('SALES')) return 'SALE';
  return null;
}

function extractRoleFromClaims(payload: Record<string, unknown>): 'SALE' | 'SUP' {
  const roleDirect = normalizeRole(payload.role);
  if (roleDirect) return roleDirect;

  const roles = payload.roles;
  if (Array.isArray(roles)) {
    for (const role of roles) {
      const normalized = normalizeRole(role);
      if (normalized) return normalized;
    }
  }

  const jobTitle = normalizeRole(payload.job_title || payload.jobTitle);
  if (jobTitle) return jobTitle;

  return 'SALE';
}

function toStringArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function extractProvincesFromClaims(payload: Record<string, unknown>, role: 'SALE' | 'SUP'): string[] {
  const candidates = [
    payload.provinces,
    payload.province,
    payload.region,
    payload['extension_provinces'],
    payload['extension_province'],
  ];

  for (const candidate of candidates) {
    const parsed = toStringArray(candidate);
    if (parsed.length > 0) return parsed;
  }

  return role === 'SUP' ? DEFAULT_SUP_PROVINCES : DEFAULT_SALE_PROVINCES;
}

function mapPayloadToUser(payload: Record<string, unknown>): UserInfo {
  const role = extractRoleFromClaims(payload);
  const provinces = extractProvincesFromClaims(payload, role);

  return {
    id: String(payload.oid || payload.sub || payload.upn || payload.unique_name || payload.email || 'ms-user'),
    username: String(payload.upn || payload.unique_name || payload.email || 'Unknown'),
    name: typeof payload.name === 'string' ? payload.name : undefined,
    email: typeof payload.upn === 'string' ? payload.upn : typeof payload.email === 'string' ? payload.email : undefined,
    role,
    provinces,
    position: typeof payload.job_title === 'string' ? payload.job_title : undefined,
    department: typeof payload.department === 'string' ? payload.department : undefined,
  };
}

export const decodeBase64Unicode = (str: string): string => {
  try {
    const base64Str = base64UrlToBase64(str);

    if (typeof TextDecoder !== 'undefined') {
      const binaryString = atob(base64Str);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    }

    const binaryString = atob(base64Str);
    const percentEncodedStr = binaryString
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('');
    return decodeURIComponent(percentEncodedStr);
  } catch (error) {
    console.error('Failed to decode base64:', error);
    throw new Error('Khong the decode JWT token. Token co the bi hong hoac khong hop le.');
  }
};

const parseTokenFromUrl = (url: string): AuthResult | null => {
  try {
    const fragment = url.split('#')[1];
    if (!fragment) return null;

    const params = new URLSearchParams(fragment);
    const accessToken = params.get('access_token');
    const expiresIn = params.get('expires_in');

    if (!accessToken || !expiresIn) return null;

    const payloadSegment = accessToken.split('.')[1];
    if (!payloadSegment) return null;

    const payload = JSON.parse(decodeBase64Unicode(payloadSegment)) as Record<string, unknown>;
    const user = mapPayloadToUser(payload);

    return {
      accessToken,
      expiresIn: parseInt(expiresIn, 10),
      tokenType: params.get('token_type') || 'Bearer',
      user,
    };
  } catch (error) {
    console.error('Failed to parse token from URL:', error);
    return null;
  }
};

export const isTokenValid = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);

  if (!token || !expiry) return false;

  const expiryTime = parseInt(expiry, 10);
  const now = Date.now();
  return now < expiryTime - 5 * 60 * 1000;
};

export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  if (!isTokenValid()) {
    clearToken();
    return null;
  }
  return localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const getStoredUser = (): UserInfo | null => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem(USER_INFO_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as UserInfo;
  } catch {
    return null;
  }
};

const saveToken = (result: AuthResult) => {
  if (typeof window === 'undefined') return;
  const expiryTime = Date.now() + result.expiresIn * 1000;
  localStorage.setItem(TOKEN_STORAGE_KEY, result.accessToken);
  localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
  localStorage.setItem(USER_INFO_KEY, JSON.stringify(result.user));
};

export const saveTokenManually = (accessToken: string): AuthResult => {
  try {
    const payloadSegment = accessToken.split('.')[1];
    if (!payloadSegment) throw new Error('Invalid token');

    const payload = JSON.parse(decodeBase64Unicode(payloadSegment)) as Record<string, unknown>;
    const user = mapPayloadToUser(payload);

    const exp = typeof payload.exp === 'number' ? payload.exp : Number(payload.exp);
    const expiryTimestamp = Number.isFinite(exp) ? exp * 1000 : Date.now() + 3600 * 1000;
    const expiresIn = Math.floor((expiryTimestamp - Date.now()) / 1000);

    const result: AuthResult = {
      accessToken,
      expiresIn,
      tokenType: 'Bearer',
      user,
    };

    saveToken(result);
    return result;
  } catch (error) {
    console.error('Failed to parse token:', error);
    throw new Error('Token khong hop le hoac khong dung dinh dang JWT');
  }
};

export const clearToken = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
  localStorage.removeItem(USER_INFO_KEY);
};

const buildAuthUrl = (): string => {
  const origin = getOrigin();
  const clientId = getClientId(origin);
  const redirectUri = origin;

  const params = new URLSearchParams({
    resource: DYNAMICS_RESOURCE,
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    prompt: 'select_account',
  });

  return `https://login.microsoftonline.com/common/oauth2/authorize?${params.toString()}`;
};

export const loginWithPopup = (): Promise<AuthResult> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('OAuth chi ho tro tren browser.'));
      return;
    }

    const authUrl = buildAuthUrl();
    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      authUrl,
      'Microsoft Login',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=yes`,
    );

    if (!popup) {
      reject(new Error('Khong the mo popup. Vui long cho phep popup trong browser.'));
      return;
    }

    let settled = false;
    let intervalId = 0;
    let timeoutId = 0;

    const cleanup = () => {
      if (intervalId) window.clearInterval(intervalId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };

    const finalizeError = (message: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        popup.close();
      } catch {
        // ignore
      }
      reject(new Error(message));
    };

    const finalizeSuccess = (result: AuthResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      saveToken(result);
      try {
        popup.close();
      } catch {
        // ignore
      }
      resolve(result);
    };

    intervalId = window.setInterval(() => {
      if (popup.closed) {
        finalizeError('Popup da bi dong truoc khi hoan tat dang nhap.');
        return;
      }

      try {
        const href = popup.location.href;
        if (!href || !href.startsWith(getOrigin())) return;

        const parsed = parseTokenFromUrl(href);
        if (parsed) {
          finalizeSuccess(parsed);
        }
      } catch {
        // Cross-origin while user is on Microsoft pages.
      }
    }, 400);

    timeoutId = window.setTimeout(() => {
      finalizeError('Login timeout sau 5 phut.');
    }, 5 * 60 * 1000);
  });
};

export const logout = () => {
  clearToken();
};

export const getToken = async (): Promise<string> => {
  const storedToken = getStoredToken();
  if (storedToken) return storedToken;
  const result = await loginWithPopup();
  return result.accessToken;
};
