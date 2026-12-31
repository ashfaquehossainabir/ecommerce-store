# Bazaar: store + CRM dashboard
Needs Node 20.6+ and MongoDB.

1. `cd server`, copy `.env.example` to `.env`, edit it, then `npm install && npm run dev`
2. In a second terminal: `cd client && npm install && npm run dev`
3. Open http://localhost:5173 and log in with your admin email to see the dashboard.

Before going live: serve over HTTPS with NODE_ENV=production, and host client/dist and /api on the same domain.
