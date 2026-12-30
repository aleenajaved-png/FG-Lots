const LOTS_API_URL =
  process.env.LOTS_API_URL || 'https://lots.teamsignal.com/leads/api/v1/lots_of_leads';

/** @type {import('next').NextConfig} */
module.exports = {
  // The lots API doesn't send CORS headers, so the browser talks to it through this proxy.
  async rewrites() {
    return [{ source: '/lots-api/:path*', destination: `${LOTS_API_URL}/:path*` }];
  },
};
