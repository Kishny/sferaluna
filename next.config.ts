import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  images: {
    remotePatterns: [
      // Avatars Google OAuth
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Cloudinary (upload avatars)
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },

  // Anciennes adresses : la page « Commencer » a été supprimée.
  async redirects() {
    // Pages déplacées sous leur univers (déc. 2026) : 301 explicites.
    // Les pages communes (/fonctionnalites, /comment-ca-marche, /faq,
    // /securite) restent en place ; seul leur ancien lien vers l'onglet 40+
    // (?univers=40plus) est redirigé. Next.js reporte la requête sur la
    // destination (?univers=40plus y est sans effet ; la balise canonique de
    // la page reste l'adresse sans paramètre). Les routes /api/* ne changent pas.
    const moved = (from: string, to: string) => [
      { source: from, destination: to, statusCode: 301 as const },
      { source: `${from}/:path*`, destination: `${to}/:path*`, statusCode: 301 as const },
    ];
    const fortyTab = (from: string, to: string) => ({
      source: from,
      has: [{ type: "query" as const, key: "univers", value: "40plus" }],
      destination: to,
      statusCode: 301 as const,
    });
    return [
      { source: "/commencer", destination: "/", permanent: true },
      ...moved("/tarifs", "/women/tarifs"),
      ...moved("/evenements", "/women/evenements"),
      ...moved("/communaute", "/women/communaute"),
      ...moved("/temoignages", "/women/temoignages"),
      ...moved("/guide", "/women/guide"),
      fortyTab("/fonctionnalites", "/40plus/fonctionnalites"),
      fortyTab("/comment-ca-marche", "/40plus/comment-ca-marche"),
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://accounts.google.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://res.cloudinary.com https://lh3.googleusercontent.com",
              "connect-src 'self' https://api.cloudinary.com https://api.stripe.com wss://ws-eu.pusher.com https://sockjs-eu.pusher.com https://cdn.liveness.rekognition.amazonaws.com wss://streaming-rekognition.eu-west-1.amazonaws.com https://streaming-rekognition.eu-west-1.amazonaws.com",
              "media-src 'self' blob: https://res.cloudinary.com",
              "worker-src 'self' blob:",
              "frame-src https://js.stripe.com https://hooks.stripe.com https://www.youtube.com https://www.youtube-nocookie.com",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
