# Yummy Delivery — Web Programming Project (Phase 1 + Phase 2)

A full-stack food-delivery course demo for Alexandria, Egypt. Browse restaurants and menus, filter by cuisine, manage the catalog, register/sign in, build a cart, submit orders and view order history/tracking. All restaurants, orders, accounts and contact messages are stored in MongoDB. No real orders, payments or courier dispatch occur.

## Team members

Nine team members (General department team size limit: 10). Each member’s actual main contribution must be confirmed and entered before submission.

| Full name | Student ID | Main contribution |
|---|---|---|
| يوسف أنور زغلول | 2401245506 | To be confirmed |
| عمر عماد حمدي | 2401245438 | To be confirmed |
| يوسف عبدالرحمن عبداللطيف | 2401245974 | To be confirmed |
| يوسف علي محمد أحمد | 2401244562 | To be confirmed |
| محمد ياسر السيد أحمد سعدالله | 2401243345 | To be confirmed |
| مروان أحمد صدقي | 2401241939 | To be confirmed |
| محمود تقي الدين إبراهيم | 2401242945 | To be confirmed |
| عمر مصطفى حسن علي الخولي | 2401245934 | To be confirmed |
| يحيى عبدالحليم عواد عبدالحليم | 2401247051 | To be confirmed |

## Technology stack

- Frontend: HTML5, CSS3, vanilla JavaScript, Fetch API, Font Awesome (existing Phase 1 assets).
- Backend: Node.js (18+), Express, Mongoose, MongoDB, dotenv, Node crypto.
- Database: `restaurants` (12 seed restaurants, 36 menu dishes), `orders`, `users`, `messages`. Orders reference restaurants and users and retain an immutable snapshot of the purchased menu and totals. Passwords are salted/scrypt-hashed; sessions use an HttpOnly cookie with a server-stored token hash. The browser keeps only the theme and temporary cart.

## Run locally

1. Install [Node.js LTS](https://nodejs.org/) and [MongoDB Community Server](https://www.mongodb.com/try/download/community). Ensure the MongoDB service is running. Alternatively, use a MongoDB Atlas connection string.
2. Open the project root in VS Code / terminal. Copy `backend/.env.example` to `backend/.env` (Windows PowerShell: `Copy-Item backend/.env.example backend/.env`). Default settings work for local MongoDB:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/yummy_delivery
   PORT=3000
   ```
   `COOKIE_SECURE=true` is optional for an HTTPS deployment (leave unset for localhost). Never commit the real `.env`.
3. Run these commands **from the root**, in order:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
   The same three commands also work inside `backend/`. Seed adds missing sample restaurants without clearing existing orders or restaurant edits. If a seeded restaurant is deleted, re-running seed restores that sample by name. Do not rerun seed just to restart the server.
4. Open **http://localhost:3000/**. Do not open the HTML via `file://` or VS Code Live Server: Express serves the frontend and API on the same origin.
5. Manage page: http://localhost:3000/manage.html (also linked in the footer). Create an account before placing an order. Promo code: `YUMMY10`.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/restaurants` | List all restaurants; optional `?cuisine=Egyptian` filter |
| GET | `/api/restaurants/:id` | Get one restaurant and menu |
| POST | `/api/restaurants` | Create restaurant and menu |
| PUT | `/api/restaurants/:id` | Update restaurant and/or menu |
| DELETE | `/api/restaurants/:id` | Delete restaurant; past order snapshots stay |
| GET | `/api/orders` | List all orders belonging to the signed-in visitor |
| GET | `/api/orders/:id` | Get one of the visitor's orders |
| POST | `/api/orders` | Create order; server validates quantities and computes all prices |
| POST | `/api/auth/register` | Register account and start session |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current signed-in visitor |
| POST | `/api/auth/logout` | Invalidate session |
| POST | `/api/messages` | Save contact form |

Errors are JSON `{ "message": "..." }` with status 400 (bad data/ID), 401 (authentication required), 404 (missing resource) or 500 (server failure). Successful creation returns 201. Catalog management is intentionally open for the local classroom demonstration, not production-ready; real deployment requires role-based authorization, rate limiting, HTTPS and further hardening.

## Screenshots

These screenshots are frontend previews captured with intercepted API responses from the same seed dataset because npm/MongoDB were unavailable in the build environment. Replace or supplement with screenshots after running the real backend locally.

| Page | Light | Dark |
|---|---|---|
| Landing | [Light](screenshots/home-light.png) | [Dark](screenshots/home-dark.png) |
| Restaurants | [Light](screenshots/restaurants-light.png) | [Dark](screenshots/restaurants-dark.png) |
| Restaurant details | [Light](screenshots/details-light.png) | [Dark](screenshots/details-dark.png) |
| Manage | [Light](screenshots/manage-light.png) | [Dark](screenshots/manage-dark.png) |

## Verification checklist

With the backend running, open a second terminal and run `npm test` for the API integration test. It creates a disposable restaurant and a sample test account/order, then deletes the temporary restaurant. Use a local demo database, not a production one. The test account and order remain for persistence demonstration.

- Home: four top-rated restaurant cards and the gallery are fetched from MongoDB; switch themes, open FAQ answers and navigate the gallery.
- Restaurants: filter by cuisine, search by name and sort; open one detail page.
- Manage: add a restaurant with a dish, edit its delivery fee, then delete it; verify each action on the listing page.
- Register, add food to cart, apply promo, checkout, see tracking and history. Tracking is simulated using elapsed time (0/20/60/120 seconds), not real delivery.
- Restart the Express server without reseeding, sign in and check history / catalog changes remain. Restart MongoDB if desired; its persistent storage must be configured.
- Open a malformed restaurant ID (400) and a valid non-existent ID (404). Confirm a missing required field returns 400.

## Phase 1 and submission notes

The landing page has been rebuilt from the supplied light and dark Figma CSS exports at exactly 1280 × 4888 pixels. Its core element sizes, coordinates and theme colors are based on the exports, and the four restaurant cards and gallery load through the API. The other Phase 1 pages and Phase 2 backend are retained. Existing food illustrations and approximate icons are used because the original image and vector assets are absent; Roslindale falls back to Georgia when not installed. The exact visual match must still be checked against the original Figma frame. The source includes 12 pages, including the management page.

Before submission: fill the real team table, verify the actual MongoDB run and screenshots, create a public GitHub repository containing the entire project, confirm its link in an incognito window, and submit via the course Google Form. Do not upload `node_modules` or `.env`. Deadline in the Phase 2 handout: 16 December 2026, 10:00 PM.

The original Figma link, supplied CSS exports, coordinate mapping and limitations are in [design/FIGMA-REFERENCE.md](design/FIGMA-REFERENCE.md). Build-time checks: JavaScript syntax passed; the home, listing, details and manage pages rendered with fixture data in both themes. The updated home was verified at 1280 × 4888, and its theme, FAQ, gallery and review controls worked with no JavaScript page errors. Full browser navigation was blocked by the environment, and npm dependency installation/MongoDB integration could not be performed here. Run the integration test and the manual checklist locally before submitting.
