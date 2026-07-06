import withPWAInit from "next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static export: no server, no API routes, no ISR/SSR. The whole
  // (app) route group is client-rendered against IndexedDB, and every
  // marketing page is pre-rendered at build time. Output lands in `out/`
  // and can be deployed as-is to Cloudflare Pages or any static host.
  output: "export",
  // Emits <route>/index.html for every page instead of <route>.html, which
  // is the most broadly compatible layout across static hosts (including
  // Cloudflare Pages' default asset serving).
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    // next/image's optimization API needs a server; this app doesn't use
    // <Image> anyway (see PhotoUploader / document detail page), but this
    // is required by Next whenever output: "export" is set.
    unoptimized: true,
  },
};

export default withPWA(nextConfig);
