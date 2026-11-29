/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出：产物输出到 out/，供 Cloudflare Pages Static HTML Export 使用
  output: 'export',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  devIndicators: false
}

export default nextConfig
