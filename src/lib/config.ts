/** Public URL of the site, used for metadata. The browser always calls same-origin /api/*. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3004').replace(
  /\/+$/,
  '',
);

/** Seeded demo accounts (see the API README). The login page offers one-click sign-in. */
export const DEMO_PASSWORD = 'Demo@123';
export const DEMO_ACCOUNTS = [
  { role: 'customer', email: 'customer@sayyara.demo' },
  { role: 'vendor', email: 'vendor@sayyara.demo' },
  { role: 'admin', email: 'admin@sayyara.demo' },
] as const;
