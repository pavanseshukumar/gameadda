/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Doodle Derby's first address, for links people have already shared.
  redirects: async () => [{ source: "/games/pictionary/:path*", destination: "/games/doodle-derby/:path*", permanent: true }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
