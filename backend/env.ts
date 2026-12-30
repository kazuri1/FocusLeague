const read = (name: string) => process.env[name]?.trim() || undefined;

/** Read lazily, so a missing value fails the request that needs it and not the whole server. */
export const env = {
  get supabaseUrl() {
    return read('VITE_SUPABASE_URL');
  },
  get supabaseAnonKey() {
    return read('VITE_SUPABASE_ANON_KEY');
  },
  get supabaseServiceRoleKey() {
    return read('SUPABASE_SERVICE_ROLE_KEY');
  },
  get cronSecret() {
    return read('CRON_SECRET');
  },
  get smtp() {
    const host = read('SMTP_HOST');
    const from = read('MAIL_FROM');
    if (!host || !from) return undefined;
    return {
      host,
      from,
      port: Number(read('SMTP_PORT') ?? 587),
      user: read('SMTP_USER'),
      pass: read('SMTP_PASS'),
    };
  },
  get siteUrl() {
    const vercelDomain = read('VERCEL_PROJECT_PRODUCTION_URL');
    return (
      read('VITE_SITE_URL') ??
      (vercelDomain ? `https://${vercelDomain}` : 'https://focusleague.vercel.app')
    );
  },
};
