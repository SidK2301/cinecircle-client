const apiOrigin = (process.env.API_ORIGIN || "http://localhost:4000").replace(/\/$/, "");

export default {
  experimental: { authInterrupts: true },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  }
};
