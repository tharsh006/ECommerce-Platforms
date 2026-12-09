const raw = import.meta.env.VITE_API_URL || '';
export const API_BASE = raw && !raw.startsWith('http') ? `https://${raw}` : raw;
