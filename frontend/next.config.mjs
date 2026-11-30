// Media upload disimpan & di-serve oleh backend (`/uploads/*`), jadi host backend
// harus diizinkan untuk next/image. Diambil dari NEXT_PUBLIC_API_URL.
const apiUrl = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL) : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      ...(apiUrl
        ? [
            {
              protocol: /** @type {"http" | "https"} */ (apiUrl.protocol.replace(":", "")),
              hostname: apiUrl.hostname,
              port: apiUrl.port,
              pathname: "/uploads/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
