/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable server actions if needed
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

module.exports = nextConfig;
