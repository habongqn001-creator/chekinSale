export type AppMode = 'sale' | 'supervisor' | 'dual' | 'denied';

export const APP_MODE = {
  sale: 'sale',
  supervisor: 'supervisor',
  dual: 'dual',
  denied: 'denied',
} as const;

export const DUAL_MODE_EMAIL = 'bong.ha@wecare.com.vn';
