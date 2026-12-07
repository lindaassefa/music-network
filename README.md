# music-network

Professional network for artists, producers, and music industry professionals. The client is Next.js. The API is Express. Accounts and relationships are in MongoDB.

## Data sources

| Source | What it is used for | Cost |
| --- | --- | --- |
| iTunes Search API | Track and album search, artwork, and audio previews on `/search` and `/details/{itunesId}` | Free, no key |
| MusicBrainz | Artist search, artist details, genres, discographies, and collaboration credits on `/discover` and `/artists/{mbid}` | Free, no key |
| Cover Art Archive | Release-group covers on the artist page, when a cover exists | Free, no key |
| MongoDB | Users, follows, portfolios, opportunities, applications, reviews, track bookmarks, and artist bookmarks | Atlas, or local MongoDB |

Express proxies iTunes and MusicBrainz. The browser does not call those APIs directly. MusicBrainz asks for about one request per second, so the server queues those calls. If MusicBrainz returns 503 or 429, the page shows a busy message and keeps the search text.

A MusicBrainz artist is a catalog listing. Bookmarking one saves a `CatalogArtist` and an `ArtistBookmark`. It does not create a music-network user, and it does not open `/profile/{id}`.

## Run locally

Start MongoDB, then:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Copy `server/.env.example` to `server/.env` and set `DATABASE_CONNECTION_STRING`. The example file has placeholders only. `.env` is gitignored. For local MongoDB, use `mongodb://127.0.0.1:27017/music-network`. Passwords are stored as bcrypt hashes. Existing plain-text passwords are hashed the next time the server starts, and the seed password stays `password123`.

```bash
cd client
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. The API runs on http://localhost:4000.

## Seed accounts

Created the first time the database is empty. Password for each account is `password123`. These accounts are for authentication, follows, and role checks. They are not stand-ins for real musicians.

| Username | Role |
| --- | --- |
| ada | Artist |
| nina | Artist |
| miles | Producer |
| jordan | Industry professional |

The seeded track bookmark and review use a real iTunes recording when that lookup succeeds.

## Repositories

- Client: https://github.com/lindaassefa/music-network-client
- Server: https://github.com/lindaassefa/music-network-server

This repository contains both apps together.

## Deploy

- Frontend: https://music-network-lindaassefas-projects.vercel.app
- API: https://music-network.onrender.com
- Database: MongoDB Atlas, database `music-network`

The production server exits if `SESSION_SECRET` or `CLIENT_URL` is missing. A production client build fails if `NEXT_PUBLIC_HTTP_SERVER` is missing. There is no localhost fallback in production.

- Vercel project root: `client`. `NEXT_PUBLIC_HTTP_SERVER` is `https://music-network.onrender.com`.
- Render service root: `server`. `render.yaml` sets `SERVER_ENV=production`. `CLIENT_URL` is `https://music-network-lindaassefas-projects.vercel.app`. Production CORS allows that origin only.
- Sessions are stored in the same MongoDB database. In production the cookie is `sameSite: "none"` and `secure: true`, and Express trusts the proxy. Leave `COOKIE_DOMAIN` unset unless the login cookie disappears after refresh.
- The class diagram is on the wiki page named `Design`: https://github.com/lindaassefa/music-network/wiki/Design. The same diagram is in `PROJECT_PLAN.md`.
