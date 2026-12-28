export default {
  devIndicators: false,
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/v1/sample",
        destination:
          (process.env.API_ORIGIN || "http://127.0.0.1:8000") +
          "/api/v1/sample",
      },
    ];
  },
};
