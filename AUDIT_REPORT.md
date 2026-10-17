# Frontend ⇄ Backend Integration Audit

Date: 2026-10-16
Frontend: `pahadi-rover` (React 19 + Vite 8, branch `frontend`)
Backend: `pahadi_rouver` (Django 5.2 + DRF 3.18, branch `Beckend`)

This report records what was found while auditing the React site against the
Django REST API, which is treated as the **source of truth**. It lists every
mismatch, classifies it, and states the planned fix. No database, credential,
deployment or git operations were performed during the audit.

---

## 1. Scope & method

* Read the backend models, serializers, views, urls, settings and existing tests
  (`room`, `cafe`, `gallery`, `testimonial`, `account`, `api`).
* Read the frontend API layer (`src/api/*`), hooks (`src/hooks/useApi.js`), the
  admin panel (`src/pages/admin/*`, `src/admin/*`) and the second panel
  (`src/cafeadmin/**`), plus Vite config.
* Compared every frontend-issued request (URL, method, payload fields) and every
  consumed response field against the backend contract.
* Verified one runtime behaviour directly against DRF source: `FileField`
  rejects string input (see §4.3).

Safety boundaries honoured: no DB connect/alter/migrate/seed/flush, no `.env`
edits, no deploy changes, no commits/pushes.

> **Revision note — verified against backend `a1325a7`.** After the first pass,
> the backend branch was fast-forwarded to `a1325a7` ("Fix room image URLs and
> add validated multipart uploads"), which already fixes several original
> findings. This report has been revised so it reflects that revision:
>
> * ✅ **Fixed server-side at `a1325a7`:** CORS middleware + env-driven
>   allowlist (was F1/§4.1); absolute image URLs for **rooms** (nested and
>   flat); room image **size/format validation**; numeric room-filter hardening;
>   a public **enquiry** endpoint; OpenAPI docs; a project test suite
>   (57 tests, green).
> * ❌ **Still genuine backend gaps:** `GET /api/auth/me/`; absolute image URLs
>   for **gallery** and **café** endpoints (serializers/views still omit request
>   context); **size/format validation** for gallery/café images.
>
> The frontend is unchanged by that revision; all frontend findings below stand.

---

## 2. Backend contract (verified)

Base prefix `/api/`. All list endpoints return a **bare JSON array** (no DRF
pagination configured). Write operations require a **superuser** (`OwnerOrReadOnly`
in `api/permissions.py`); unauthenticated writes return 401, ordinary-user writes
return 403. Public reads for non-superusers are filtered to `is_active` /
`is_available` rows only.

| Endpoint | Methods | Notes |
| --- | --- | --- |
| `/api/auth/login/` | POST | `{username,password}` → `{access,refresh}`; 401 `{message}` |
| `/api/auth/refresh/` | POST | simplejwt `TokenRefreshView` |
| `/api/auth/register/` | POST | always **403** `{detail:"Public registration is disabled."}` |
| `/api/rooms/` | GET, POST | filters: `max_guests,bedrooms,bathrooms,min_price,max_price`; nested `facilities`, `images` |
| `/api/rooms/<slug>/` | GET, PATCH, DELETE | **slug-keyed**, not id |
| `/api/rooms/<int:room_id>/facilities/` `…/<int:facility_id>/` | GET, POST, PATCH, DELETE | numeric id |
| `/api/rooms/<int:room_id>/images/` `…/<int:image_id>/` | GET, POST, PATCH, DELETE | numeric id; `image` = absolute URL; real multipart upload; size/format validated |
| `/api/cafe/categories/` | GET, POST | nested `items` (with nested `images`) |
| `/api/cafe/categories/<int:pk>/` | GET, PATCH, DELETE | |
| `/api/cafe/categories/<cid>/items/` `…/<iid>/` | GET, POST, PATCH, DELETE | items only exist under a category |
| `/api/cafe/categories/<cid>/items/<iid>/images/` `…/<image_id>/` and flat alias `/api/cafe/items/<iid>/images/` | GET, POST, PATCH, DELETE | |
| `/api/gallery/` `…/<pk>/` | GET, POST, PATCH, DELETE | fields: `title,description,image,category,is_active` |
| `/api/testimonials/` `…/<pk>/` | GET, POST, PATCH, DELETE | fields: `id,name(read-only),message,rating,is_active,created_at,updated_at` |
| `/api/enquiry/` | GET, POST | **POST is public** (`name,phone,check_in,check_out,number_of_guests,room`=slug,`message`); GET owner-only list |
| `/api/schema/`, `/api/docs/`, `/api/redoc/` | GET | OpenAPI schema + Swagger/ReDoc (owner not required) |

Notable model facts driving the mismatches below:

* `Room`: `name, slug, short_description, long_description, max_guests, bedrooms,
  bathrooms, bed_type, price, availability_text, is_active`. **No** `price_unit`
  or `breakfast`.
* `RoomFacility`: `name` only (**no** `description`).
* `RoomImage` / `CafeImage`: `image` (ImageField), `alt_text`, `is_primary`.
* `CafeCategory`: `name, blurb, is_active` (**no** slug/image/description).
* `CafeMenuItem`: `name, description, price (Decimal, rupees), tags (JSON list),
  is_available`. **No** slug/compareAtPrice/currency/itemType/dietaryTags/
  preparationTime/isFeatured/status/displayOrder.
* `CafeImage` belongs to `CafeMenuItem` (`item`), not to a category.
* `Testimonial`: `user` FK, `message`, `rating (1–5)`, `is_active`. **No** guest
  name/location/context/quote storage; `name` is derived from the owner's User.
* There is **no `Cafe` model** — only categories/items/images.
* `enquiry` app: `RoomEnquiry(name,phone,check_in,check_out,number_of_guests,
  room` FK by **slug**`,message,status,created_at)`; `status` is server-managed.
* The site's contact form currently uses **WhatsApp deep links**, but a real
  `POST /api/enquiry/` endpoint now exists and could be wired instead.

---

## 3. Frontend findings

### 3.1 Critical / blocking

**F1 — Cross-origin requests are impossible (CORS). ✅ FIXED at `a1325a7`.**
`corsheaders` is in `INSTALLED_APPS` but `corsheaders.middleware.CorsMiddleware`
is missing from `MIDDLEWARE`, and no `CORS_ALLOWED_ORIGINS` is set
(`pahadi_rouver/settings.py:54-78`). Any browser request from the site origin to
the API origin is therefore blocked. The frontend already documents this and
works around it by proxying same-origin through Vite
(`vite.config.js:15-26`, `src/api/menu.js:7-17`, `src/api/roomsFeed.js:8-19`),
but the authenticated admin calls the API **directly** via
`VITE_API_BASE_URL` (`src/api/client.js:30-33`), so the admin panel cannot work
against the deployed API cross-origin.
→ **Backend fix already applied at `a1325a7`:** `CorsMiddleware` is present
(`settings.py:91`) with an env-driven `CORS_ALLOWED_ORIGINS`/regexes allowlist.
No further backend change needed; deployment must set the production origin.

**F2 — Admin edits send URLs where the backend requires uploaded files.**
`image` is an `ImageField` on every image model. DRF's `FileField` rejects a
string (`invalid`), so gallery create, room-image create and cafe-image create
always fail with 400 when the current forms submit an image URL
(`GalleryPage.jsx:43,66-74`, `RoomDetailsPage.jsx:454`, `ImageField`).
→ Frontend fix: real file uploads (multipart) using `client.js`'s existing
`FormData` support (`client.js:182-190`).

**F3 — Room detail is fetched by numeric id, but the backend is slug-keyed.**
`RoomDetailsPage` reads `useParams().roomId` and calls
`GET /api/rooms/<roomId>/` (`RoomDetailsPage.jsx:29-32`, `src/api/rooms.js:14`).
The URL pattern is `rooms/<slug:slug>/` (`room/urls.py:14-18`), so a numeric id
returns 404. The public site already does this correctly by slug
(`src/api/roomsFeed.js:126-131`). Stale subtitle also claims no edit/delete
exists (`RoomDetailsPage.jsx:511`) even though `PATCH`/`DELETE` do.

**F4 — Testimonial create/update payloads do not match the API.**
The form sends `name,quote,rating,location,context` (`TestimonialsPage.jsx:46-52`)
but the serializer accepts `message,rating,is_active` (plus read-only `name`).
Unknown keys are silently ignored by DRF, so `message` is missing and the request
fails 400. `TESTIMONIAL_FIELDS` in `src/api/schema.js:37-43` encodes the wrong
names.

**F5 — Gallery create/update sends a non-existent `alt` field.**
The serializer exposes `title,description,image,category,is_active`
(`gallery/serializers.py`). The form sends `title,image,category,alt`
(`GalleryPage.jsx:43-45`, `GALLERY_FIELDS` in `schema.js:30-35`). `alt` is
dropped; `description`/`is_active` are never set (so items are always active and
the description never persists). Reads are fine (`mapGalleryRecord` falls back to
`title`).

**F6 — The second panel (`src/cafeadmin/**`) is completely unauthenticated and
calls invented endpoints.**
`isCafeAdminPath` mounts `CafeAdminApp` at `/dashboard,/cafes,/categories,
/menu-items,/testimonials` outside any auth guard (`App.jsx:109-118`,
`cafeadmin/routes.js`). Its API repository targets `/cafes`, `/categories`,
`/menu-items`, `/testimonials` with **no `/api` prefix, no trailing slash, and
DISCOVERY** (`cafeadmin/data/api/apiRepositories.js:82-159`), none of which exist.
It also assumes camelCase fields and integer-minor-unit prices
(`cafeadmin/data/api/normalize.js`), while the API is snake_case and rupees.
Decision: this panel is kept as a **mock-data demo only**. It will be placed
behind the shared auth guard, and its API mode will be disabled (with a clear
pointer to the real admin at `/admin`) rather than rewired — the backend has no
`Cafe` model to satisfy it.

### 3.2 Field-mapping mismatches (read path)

* `mapRoomImageRecord` reads `alt` / `image_alt` but the backend field is
  `alt_text`, so alt text always falls back to "Room photo"
  (`src/api/normalize.js:150-158`).
* `mapRoomRecord` reads optional `price_unit` / `breakfast` that the backend
  never sends — harmless (they resolve to `null`) but misleading.
* `TESTIMONIAL_FIELDS` / `mapTestimonialRecord` expect `quote`; backend sends
  `message`. The public testimonials section silently falls back to static data
  because of this.
* `GALLERY_FIELDS.alt` / `mapGalleryRecord` expect `alt`; backend sends
  `description`.
* `mapCafeCategoryRecord` / `mapCafeItemRecord` are actually **correct** for the
  backend (`blurb`, `is_active`, `is_available`, nested `items`/`images`,
  `price`), so the public menu is close to correct.
* `buildRegisterPayload` sends `re_password` (`schema.js:84-92`) — irrelevant
  because registration is disabled server-side, but the field name is wrong.

### 3.3 Missing capability (frontend gaps vs. backend)

* `src/api/rooms.js` exposes no `updateRoom`/`deleteRoom` although the backend
  supports `PATCH`/`DELETE /api/rooms/<slug>/`.
* Admin `RoomDetailsPage` cannot edit or delete a room (see F3/§3.1).
* `CafeItemsPage` item price is submitted as raw text (`"₹220"`), which the
  backend `DecimalField` rejects; there is also no `is_available` toggle even
  though the backend has the field and gates public visibility on it
  (`CafeItemsPage.jsx:41,80-89`).
* Admin `CafeCategoriesPage` has no `is_active` toggle (backend gates public
  visibility on it).
* `RoomDetailsPage` facilities form offers a `description` that the backend does
  not store (`RoomDetailsPage.jsx:254-264`).

### 3.4 Auth

* Login works against the real contract (`{username,password}` →
  `{access,refresh}`, `src/api/auth.js:86-102`).
* Registration is offered in the UI (`/admin/register`, link on the login page)
  but the backend always returns 403. The page should not advertise an account
  creation flow that cannot succeed.
* There is no `GET /api/auth/me/`, so the UI cannot tell whether the signed-in
  account is the owner/superuser; a non-owner sees the admin shell but every
  action 403s. A small read-only identity endpoint would let the UI show a clear
  "not authorised" state (backend permissions still enforce security).

### 3.5 Contract ambiguities already handled correctly

* `extractList` tolerates bare arrays and `{results}`; admin hooks ignore the
  ignored `?page=` param (backend does not paginate) — no change required.
* Public contact/enquiry currently uses WhatsApp deep links (working). A real
  public `POST /api/enquiry/` now exists; wiring it is optional and out of scope
  unless the product wants in-app enquiries.

---

## 4. Backend findings (genuine gaps only)

### 4.1 CORS not configured — ✅ already fixed at `a1325a7`.
`corsheaders` middleware + env allowlist are now present (`settings.py:91`,
~225-237). No further backend change needed.

### 4.2 Gallery and café views omit serializer `context={"request": request}`.
Rooms (nested + flat) now pass context and return **absolute** image URLs
(`room/serializers.py` `AbsoluteImageField`; verified by
`RoomImageURLTests`). Still missing:
* `gallery` (`gallery/views.py:24,38,64,84`) — serializer uses a plain
  `ImageField`, so URLs come back **relative**.
* `café` item/image serializers/views (`cafe/serializers.py`,
  `cafe/views.py:167,199,246,352,381,417`) — nested and flat image URLs are
  **relative**.
* `testimonial` — **not an issue**: `Testimonial` has no image field, so context
  is irrelevant there.

### 4.3 Image upload size/format validation covers rooms only.
`room/serializers.py` validates size (`MAX_ROOM_IMAGE_UPLOAD_SIZE`, default
10 MiB), content type and Pillow-detected format. `gallery/serializers.py` and
`cafe/serializers.py` have **no** equivalent guard — an oversized or unsupported
image is accepted wherever Pillow can open it. Fix: extract the room validator
into a shared helper and apply it to gallery/café.

### 4.4 No `/api/auth/me/` (see §3.4). Small, read-only, no schema change.

Everything else the frontend needs already exists server-side.

---

## 5. Planned changes

### Frontend
1. **`src/api/schema.js` + `src/api/normalize.js`**: correct testimonial mapping
   (`message`), gallery mapping (`description`, `is_active`), room-image alt
   (`alt_text`), remove the unused `re_password` assumption, drop dead
   `price_unit`/`breakfast` notes. Keep tolerant aliases so nothing regresses.
2. **`src/api/rooms.js`**: add `updateRoom(slug,data)` / `deleteRoom(slug)`;
   fix `getRoom` to be slug-based.
3. **Admin rooms**: `RoomDetailsPage` keyed by slug, add edit/delete room
   (`PATCH`/`DELETE`), remove the non-existent facility `description`, real
   multipart image upload with a file picker, correct stale copy.
4. **Admin gallery**: send `title,description,category,is_active`, real file
   upload, `is_active` toggle.
5. **Admin testimonials**: send `message,rating,is_active`; surface read-only
   `name`; `is_active` toggle.
6. **Admin cafe**: numeric price input (strip ₹, store rupees), add `is_available`
   (items) and `is_active` (categories) toggles.
7. **Auth**: hide/neutralise the registration flow to match the 403 contract;
   optionally use `/api/auth/me/` to gate the admin shell with a clear
   "not authorised" state.
8. **`src/cafeadmin/**`**: put the whole panel behind the shared auth guard and
   disable API mode (mock data only), directing users to the real admin at
   `/admin` for live content. No endpoint rewiring (no backend `Cafe` model).
9. **`vite.config.js`**: make the proxy target env-configurable and cover all
   `/api` + `/media` paths.

### Backend
1. ✅ CORS — already done at `a1325a7`; no change.
2. Pass `context={"request": request}` (and an absolute `AbsoluteImageField`) to
   the **gallery** and **café** serializers/views so their image URLs are
   absolute like rooms. Testimonials need no change.
3. Extract the room image validator into a shared helper and apply it to the
   gallery and café image serializers.
4. Add `GET /api/auth/me/` (authenticated) returning `username,email,is_staff,
   is_superuser` (and display name).
5. Extend the existing tests (project uses an in-memory SQLite
   `pahadi_rouver.test_settings`) to cover the above; keep the full suite green.
   Migrations, if any are generated, will **not** be applied without approval
   (none are expected).

---

## 6. Verification plan

* Frontend: `npm run lint`, `npm test` (node --test: schema/normalizer/admin
  unit tests, incl. new cases for the corrected mappings), `npm run build`.
* Backend: run the existing suite plus new tests using the in-repo
  **SQLite in-memory test settings** (`pahadi_rouver.test_settings`) so the
  PostgreSQL `.env` configuration is never touched, via
  `python manage.py test --settings=pahadi_rouver.test_settings`.
  Baseline: **57 tests, green**.
* No live database, secret, or deployment is contacted or modified.

---

## 7. Out of scope / deliberate non-changes

* `src/lib/price.js`, WhatsApp contact flows, public static `src/data/*`
  fallbacks — working as designed.
* Backend dead code (e.g. the unreachable `if not request.user.is_authenticated`
  in `TestimonialListCreateView.post`) left untouched to minimise surface.
* No commits, pushes, or deployment changes.
