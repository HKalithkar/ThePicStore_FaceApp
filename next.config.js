/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverComponentsExternalPackages: ["mongoose", "aws-sdk"],
  },
  images: {
    domains: ["groupfaces-qrcode.s3.amazonaws.com", "groupfaces-qrcode.s3.us-east-1.amazonaws.com"],
    unoptimized: true,
  },
}

module.exports = nextConfig
