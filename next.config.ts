
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'books.google.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  env: {
    GOOGLE_BOOKS_API_KEY: 'YOUR_API_KEY_HERE',
    YOUTUBE_API_KEY: 'YOUR_API_KEY_HERE',
  },
   webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.externals.push({
      'pdfjs-dist': `
        const pdfjs = require('pdfjs-dist/legacy/build/pdf.js');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        module.exports = pdfjs;
      `,
    });
    return config;
  },
};

export default nextConfig;
