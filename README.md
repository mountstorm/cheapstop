# ValueStop

**Type a grocery list, see which nearby store is cheapest, and tap once for directions.**

[![Hackathon](https://img.shields.io/badge/Emory%20Hacks%202025-Smart%20City%20track-4a3421)](https://github.com/mountstorm/cheapstop)

*Formerly CheapStop. Built for the Smart City track at Emory Hacks, Fall 2025.*

## What it does

- **Finds your location** with the browser's geolocation
- **Finds nearby stores** with the Gemini API
- **Compares prices** for your items across stores such as Walmart, Target, Kroger, CVS and Walgreens
- **Sorts by cheapest total**, so the best deal is on top
- **One tap to Google Maps** directions to the store you pick
- **A cartoon UI** with bold borders and playful animations

## How it works

```mermaid
flowchart LR
  B["React + Vite<br/>browser"] -- "location + item list" --> S["Express server<br/>POST /api/search"]
  S --> G["Gemini API<br/>nearby stores"]
  S --> C["Cheerio scraper<br/>store prices"]
  S -- "stores, cheapest first" --> B
  B --> M["Google Maps<br/>directions"]
```

No database. Every search is live.

## Run it

Needs Node 18 or newer, a [Gemini API key](https://aistudio.google.com/app/apikey) and a Google Maps API key.

```bash
npm run install:all
```

Create `server/.env`:

```env
GEMINI_API_KEY=your_key
GOOGLE_MAPS_API_KEY=your_key
PORT=3001
```

```bash
npm run dev
```

Open http://localhost:5173 and allow location access.

## Known limitations

- **Prices can be mock data.** Retailers block scrapers, so when a scrape fails the server falls
  back to realistic placeholder prices. Treat results as a demo, not a shopping guide.
- **Gemini failures fall back to a fixed set of Atlanta stores.**
- **Hackathon code**: no tests, and CORS is open for local development only.
- **Needs HTTPS in production**, since browsers only allow geolocation on secure origins.

Made by [Muzaffar Khaydarov](https://github.com/mountstorm).
