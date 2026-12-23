/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The share picture was drawn at this address before it became a file; links already shared still ask for it.
  redirects: async () => [{ source: "/opengraph-image", destination: "/opengraph-image.jpg", permanent: true }],
};

export default nextConfig;
