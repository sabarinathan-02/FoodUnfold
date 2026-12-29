# FoodUnfold — v1.0.0

> **Uncover the world of food.**

**FoodUnfold** is a modern, visual-first food discovery and recommendation platform built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **React Router**, **TanStack Query**, **React Hook Form**, and **Zod**.

## Features (V1 — Initial Release)

- **Unified Discover & Intelligent Search (`/`)**
  - Google/YouTube-style text-only auto-suggest dropdown with keyboard navigation (`↑` `↓` `Enter` `Esc`), recent searches, and bold match highlighting.
  - Natural-language intent chips (*taste*, *texture*, *region*, *diet*, *ingredient*, *time*) filtering **30 regional dish cards live** right below the search bar.
  - Horizontal category chips, **Surprise me** action, and curated shelves (*Picked for you*, *Popular in Tamil Nadu*, *Discover regional favourites*, *Something new to try*, *Recently explored*).
- **Explore (`/explore`)** — Multi-facet filters (dietary, category, region, taste, texture, cuisine, prep time, key ingredients) with sorting and active filter pills.
- **Dish Detail (`/food/:slug`)** — Visual info blocks (*Commonly eaten*, *Origin*, *Taste*, *Texture*), top-right **Save** icon, inline **Add to collection**, centered **Mark as tried** toggle, hover-preview **Key ingredients** (click opens Google Images), visual **Regional varieties**, collapsible origin notes, and prominent **View Recipe** & **Find Restaurants Near Me** actions.
- **Recipes (`/recipes`, `/recipes/:slug`)** — **30 complete recipes** (14 hand-crafted with exact measurements), serving scaler inside the Ingredients card, persisted ingredient checklist with header reset icon, and **8 logical cooking-process step photos**.
- **Guided Cooking (`/cook/:slug`)** — Focused one-step-at-a-time cooking flow with progress bar, working countdown timer, and completion state.
- **Real-Time Nearby Restaurants (`/restaurants`, `/restaurants/:slug`)** — Live **OpenStreetMap Overpass API** lookup (1–10 km radius), browser **GPS / Relocate** & any-city **Nominatim** search, **Esri World Street Map** interactive tiles (with OSM fallback) featuring clickable pins, zoom, and pan, plus real **Google Maps Directions** & review links.
- **For You (`/for-you`)** — Editable taste/texture/dietary/cuisine preferences with deterministic matching and feedback actions.
- **Collections & Saved (`/collections`)**, **Profile (`/profile`)**, **Contribute (`/community`)**, and **Moderation (`/admin`)**.
- **Authentication UI (`/auth/*`)** — Local hashed account registry (Sign in, Sign up, Forgot password, Reset password) plus optional real **Google Identity Services** & **Facebook Login SDK** integration via `client/.env`.

## Run Locally

```bash
cd client
npm install
npm run dev
```

Build for production:

```bash
cd client
npm run build
```

## Optional Real OAuth Setup

Copy `client/.env.example` to `client/.env` and add your keys to enable live Google / Facebook sign-in popups:

```env
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
VITE_FACEBOOK_APP_ID=your-facebook-app-id
```

Restart `npm run dev` after saving.
