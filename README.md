# Filtergo Lots Marketplace

Next.js 14 (app router), React 18, Tailwind 3. A rebuild of https://lots.filter-go.com.

New here, or an AI assistant picking this up? Start with [HANDOFF.md](HANDOFF.md).

## Run

```bash
npm install
npm run dev
```

`npm run export` zips the project for handing over.

The map needs no key: it uses MapLibre with free OpenFreeMap tiles. Keep the attribution in its corner; the map data licence requires it.

## Where things are

| Path | What |
| --- | --- |
| `src/lib/site.js` | Brand name, colours, contact details, HubSpot form IDs |
| `src/messages/en.json` | UI copy |
| `src/lib/api.js` | Every API call (proxied through `/lots-api`, see `next.config.js`) |
| `src/context/MarketListProvider.jsx` | Filters, pagination, selected lot, map level |
| `src/components/marketplace/` | Page, list, filters, lot detail, interest form |
| `src/components/map/` | Map, legend, popups, boundaries |
| `src/lib/mock-leads.js` | Made-up leads; swap for an API call later |
| `src/lib/lead-heat.js` | Lead heat map: blur, colours, intensity |
| `src/lib/basemap.js`, `src/lib/map-styles.js` | Background map colours, boundary colours |
| `tailwind.config.js` | Design tokens. Breakpoints are max-width (`md:` means 991px and below) |

Leads are sample data. With real leads, blur or group them on the server before sending them: anything
sent to the browser can be read there, even if the map only shows heat.

The interest form posts to the live HubSpot form: submitting it creates a real lead.
