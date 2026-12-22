/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // No ESLint config in this repo; type safety is enforced by `npm run typecheck`.
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
