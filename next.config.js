/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the site is plain HTML/JS and runs on any free static host.
  output: 'export',
  images: { unoptimized: true },
  turbopack: { root: __dirname },
}

module.exports = nextConfig
