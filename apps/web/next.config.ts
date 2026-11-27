/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // 🔥 WAJIB untuk Leaflet

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/uploads/**",
      },
    ],
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:4000/api/:path*",
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/setup-awal/step5-payment",
        destination: "/setup-awal/payment",
        permanent: true,
      },
      {
        source: "/setup-awal/step5-payment/:path*",
        destination: "/setup-awal/payment/:path*",
        permanent: true,
      },
      {
        source: "/setup-awal/dokumen-penanggung-jawab",
        destination: "/setup-awal/dokumen-pemilik",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
