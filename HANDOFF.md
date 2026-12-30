# Handoff: Filtergo Lots Marketplace prototype

Read this first. It explains what this project is, why it looks the way it does, and what to do next.
Written 29 December 2026. The code is the source of truth if the two disagree.

## What it is

A design prototype, not a production app. It started as a copy of the live dashboard at
https://lots.filter-go.com and is now the base for new features.

The business sells **qualified leads by location**. A "lot" is a territory made of one or more zip codes.
Buyers browse lots on a map and express interest in one. The API calls lots "markets"; the UI says "lots".

## What the owner asked for, in order

1. Copy the live dashboard exactly: design, interactions and copy. New features go on top of it.
2. Show the map without Google Maps, because no key or billing was available. Keep zip codes and
   markers, and leave room for a heat map. "It's all prototype, so it's design, no production."
3. Generate random leads and show them per lot as a heat map, in the spirit of Airbnb's approximate
   areas. **Never use markers or anything else that gives away where a lead is.**
4. Colour the heat map like fire and weather maps: blue flame edge, yellow, orange, red. The first
   version was all rose and maroon, and was rejected.
5. Make the project exportable, with this context for the next AI model.

## Run it

Needs Node 18.17 or newer and an internet connection. No keys or accounts.

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
npm run export   # writes filtergo-lots-export.zip
```

Stop the dev server before `npm run build`: both write to `.next`. There are no automated tests.

Useful links while working:

- State view: `/?country=us&state=or&search=Oregon&searchText=Oregon`
- Lot view: `/?country=us&state=or&zipCode=97520&search=Oregon&searchText=Oregon`

The welcome dialog shows once per browser tab session.

## What is real and what is made up

| Thing | Status |
| --- | --- |
| Lots, prices, population, boundaries, search | **Live production data**, read through the `/lots-api` proxy |
| Interest form | **Live HubSpot form.** Submitting it creates a real lead. Never submit it as a test |
| Leads and the heat map | **Made up** in the browser by `src/lib/mock-leads.js` |
| Background map | Free OpenFreeMap tiles, no uptime guarantee |

## How it fits together

- `src/components/marketplace/MarketplacePage.jsx` is the page. It renders in the browser only.
- `src/context/MarketListProvider.jsx` holds filters, paging, the selected lot and the map level.
- `src/lib/api.js` has every API call. The lots API sends no CORS headers, so calls go through the
  rewrite in `next.config.js`. **A static export (`output: 'export'`) would therefore load no data.**
  Host it somewhere that runs Next.js, or add your own proxy.
- `src/components/map/LotsMap.jsx` is the map, used for both the main view and the lot details dialog
  (`single`). It has three levels:
  1. `country`: one bubble per state with its number of lots
  2. `state`: every lot boundary, plus the heat map
  3. `market`: one lot's zip codes, plus nearby lots loaded as you pan
- Zooming out two steps from where a view settled returns to the level above.
- Copy is in `src/messages/en.json`. Brand details are in `src/lib/site.js`.
- Tailwind breakpoints are **max-width**: `md:` means 991px and below.

### Leads and heat map

- `src/lib/mock-leads.js`: 3 to 60 leads per lot, scaled by population, clustered around a few spots
  inside the real boundary. Seeded by lot ID, so they are the same on every visit.
- `src/lib/lead-heat.js`: turns leads into heat. Colours are the `FLAME` list, which also drives the
  legend. Blur is a fixed distance on the ground, so zooming in never singles out a lead. Keep that.
- `src/components/map/LeadHeatControl.jsx`: legend and on/off switch. Off restores solid lot colours.
- The country view has no heat map: boundaries only load once a state is open.

### Background map

- `src/lib/basemap.js`: map style, with colours picked to resemble the live site.
- `src/lib/landcover-tiles.js`: repaints terrain tiles so zoomed-out land is green and beige.
- Keep the attribution in the corner. The map data licence requires it.

## Rules to keep

- No lead markers, exact lead positions or lead details in the UI.
- With real leads, blur or group them **on the server**. Anything sent to the browser can be read there,
  even if the map only shows heat. The current in-browser blur is acceptable only for made-up data.
- Keep the look and copy of the original unless the owner asks for a change.
- `lottie-react` must stay on version 2; version 3 has no default export and breaks the loader.

## State of play

Working: the full marketplace UI, three map levels, search, filters, lot details, heat map, phone layout.
Before the map was replaced, the page was compared with the live site at desktop, tablet and phone sizes
and matched. The map itself now resembles the live one but is not identical.

Last checked on 29 December 2026 from a clean unzip of the export: install, lint, build, live data, address
search, and the heat map at tablet size.

Not tested: submitting the interest form (on purpose).

Known rough edges:

- "Available" lots are blue and so is the cool edge of the heat map. A violet edge is an option.
- Heat can spill slightly past a lot's boundary, because MapLibre cannot clip a heat map to a shape.
- FK Display is a commercial font. Check the licence before any public launch.
- The live site's tracking scripts were left out on purpose.

## Where to pick up

Nothing is half finished. Open questions for the owner:

1. Should each lot show its number of leads (card, popup and details)? Suggested, not answered yet.
2. Should the first US map show heat too? It would need totals per state from the API or mock data.
3. Should the interest form point to a test HubSpot form while this is a prototype?
