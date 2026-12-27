/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  serverExternalPackages: ["idb-keyval", "@zxing/browser"],
};

export default nextConfig;
