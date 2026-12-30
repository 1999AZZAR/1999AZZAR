/** @type {import('next').NextConfig} */
const nextConfig = {
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/id', destination: '/', permanent: true },
      { source: '/en', destination: '/', permanent: true },
      { source: '/login', destination: '/', permanent: true },
      { source: '/porto', destination: '/projects', permanent: true },
    ]
  },
}

module.exports = nextConfig
