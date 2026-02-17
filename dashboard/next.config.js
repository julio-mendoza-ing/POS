/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    reactStrictMode: true,
    images: {
        domains: ['localhost'], // Add your PocketBase domain here
    },
    async rewrites() {
        return [
            {
                source: '/api/pb/:path*',
                destination: `${process.env.POCKETBASE_URL || 'http://localhost:8090'}/api/:path*`, // Proxy to PocketBase
            },
        ];
    },
};

module.exports = nextConfig;
