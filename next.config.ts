import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images:{
    remotePatterns:[
      {
        hostname:"rapid-narwhal-827.convex.cloud",
        protocol:"https",
        port:""
      },
      {
        hostname:"images.unsplash.com",
        protocol:"https",
        port:""
      }
    ]
  },
  cacheComponents:true
};

export default nextConfig;
