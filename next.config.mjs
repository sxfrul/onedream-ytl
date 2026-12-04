/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf.js (admin flyer upload) has an optional Node-only "canvas"
  // dependency; tell webpack the browser build doesn't need it.
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
