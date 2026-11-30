import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({
  output: 'standalone',
  async headers() {
    if (process.env.SITE_NOINDEX !== 'true') return [];
    return [{source: '/:path*', headers: [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}]}];
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/de',
        // temporary on purpose: browsers cache permanent redirects for good
        permanent: false,
      },
    ];
  },
});
