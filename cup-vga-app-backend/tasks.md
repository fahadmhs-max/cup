# Task: Backend additions for Cup Mobile App (NestJS API)

Tum hamari existing **NestJS + MongoDB** API par kaam kar rahe ho (global prefix `/api/v1`, JWT auth: accessToken/refreshToken/verificationToken pehle se hain). Mobile app (React Native) ke liye kuch fields aur endpoints missing hain — niche exactly implement karo. **Conventions:**

- List responses ka shape: `{ data: T[], pagination: { page, limit, total, pages } }`
- Errors standard NestJS: `{ statusCode, message, error }`
- Jo endpoints customer-facing browsing hain wo `@Public` (no auth); owner/user actions Bearer required.
- Har naye field/endpoint ka **TypeScript interface / response example** bhi do taa ke mobile types match kar saken.
- `x-lang: en | ar` header aata hai — i18n messages support karo jaise abhi hai.

---

## 1. `Restaurant` entity — naye fields add karo

Existing Restaurant ke saath yeh fields add karo (schema + create/update DTO + responses sab jagah):

| Field                  | Type                                                                                   | Purpose                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `location`             | GeoJSON Point `{ type: 'Point', coordinates: [lng, lat] }` (2dsphere index)            | Maps + nearby + distance                                                                               |
| `latitude` `longitude` | number (response convenience — `location.coordinates` se derive karke bhi de sakte ho) | Mobile maps directly use karega                                                                        |
| `coverImages`          | `string[]` (URLs, max ~10)                                                             | Owner cover/gallery images upload karta hai — abhi koi field nahi. Detail page gallery yahi use karegi |
| `priceTier`            | `string` enum-ish (`"$"` `"$$"` `"$$$"` `"$$$$"`)                                      | List/detail card price dikhata hai                                                                     |

**Computed/populated fields jo response mein chahiye (store karne zaroori nahi):**

- `offersCount: number` — is restaurant ke active offers ki count
- `category: { _id: string; title: string }` — sirf `categoryId` mat bhejo, **populate** karke object bhejo (card "type" dikhata hai)
- `isFavorited: boolean` — agar request authenticated hai to current user ke liye yeh restaurant favorite hai ya nahi

**CreateRestaurantDto / UpdateRestaurantDto** mein add karo: `latitude` (number, required), `longitude` (number, required), `coverImages?` (string[]), `priceTier?` (string).

Updated `GET /restaurants/list` aur `GET /restaurants/:id` in saare naye fields ke saath bhejein.

Expected Restaurant response shape:

```ts
interface Restaurant {
  _id: string;
  ownerId: string;
  restaurantLogoUrl: string;
  coverImages: string[];          // NEW
  storeName: string;
  storeDescription: string;
  category: { _id: string; title: string }; // NEW (populated, replaces bare categoryId)
  categoryId: string;             // keep for backward-compat if needed
  phoneNumber: string;
  countryCode: string;
  email: string;
  address: string;
  locationUrl?: string;
  latitude: number;               // NEW
  longitude: number;              // NEW
  priceTier: string;              // NEW e.g. "$$$"
  offersCount: number;            // NEW (computed)
  isFavorited: boolean;           // NEW (per authed user; false if anonymous)
  operatingHours?: { day: 'MONDAY'|...|'SUNDAY'; openingTime: string; closingTime: string }[];
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  status: 'ACTIVE' | 'INACTIVE';
  isActive: boolean;
  createdAt: string;
}
```

---

## 2. `Offer` entity — naye fields add karo

| Field                  | Type                                                                | Purpose                                                             |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `latitude` `longitude` | number                                                              | Home map markers (ya restaurant ki location se inherit/copy kar do) |
| `restaurant`           | populated object `{ _id, storeName, restaurantLogoUrl, priceTier }` | Home map card restaurant ka naam/logo dikhata hai                   |

**`status` enum:** Mobile ko `'ACTIVE' | 'INACTIVE' | 'SCHEDULED' | 'EXPIRED'` chahiye. Do tareeke — koi ek karo:

- (A) Enum extend karke yeh values store/return karo, **ya**
- (B) `status` ko `startDate`/`endDate`/`isActive` se **server-side derive** karke response mein bhejo (SCHEDULED = startDate future, EXPIRED = endDate past, baaki ACTIVE/INACTIVE).

Expected Offer response shape:

```ts
interface Offer {
  _id: string;
  restaurantId: string;
  restaurant: {
    _id: string;
    storeName: string;
    restaurantLogoUrl: string;
    priceTier: string;
  }; // NEW populated
  title: string;
  description: string;
  images?: string[];
  isFree: boolean;
  discount?: number; // 0-100
  startDate: string; // ISO
  endDate: string; // ISO
  happyHour: { startTime: string; endTime: string }; // "HH:mm"
  location: string;
  latitude: number; // NEW
  longitude: number; // NEW
  status: 'ACTIVE' | 'INACTIVE' | 'SCHEDULED' | 'EXPIRED'; // NEW values
  createdAt: string;
}
```

---

## 3. Naye Endpoints

### 3.1 Public Offer Discovery (home map / customer feed) — `@Public`

- `GET /offers/discover` → query `{ page=1, limit=10, search?, categoryId?, lat?, lng?, radiusKm? }`
  → `{ data: Offer[] (restaurant populated + latitude/longitude), pagination }`
  - Agar `lat/lng/radiusKm` aayein to nearby (geoWithin / `$near`) results; warna latest **active** offers.
  - Sirf wo offers jinka `status` effectively ACTIVE hai aur date-range valid hai.

### 3.2 Banners (Trending tab) — naya entity, `@Public`

- Naya `Banner` model: `{ _id, imageUrl, linkUrl, order, isActive }`
- `GET /banners` → `{ data: Banner[] }` (sirf `isActive=true`, `order` ascending)
- (Optional admin CRUD: `POST/PATCH/DELETE /banners` Bearer+admin)

```ts
interface Banner {
  _id: string;
  imageUrl: string;
  linkUrl: string; // external URL jise app Linking.openURL se kholega
  order: number;
  isActive: boolean;
}
```

### 3.3 Notifications (Bearer required)

- `GET /notifications` → query `{ page=1, limit=20 }` → `{ data: Notification[], pagination }`
- `PATCH /notifications/:id/read` → `{ message }`
- `PATCH /notifications/read-all` → `{ message }`
- `POST /notifications/device-token` → body `{ token: string, platform: 'ios' | 'android' }` → `{ message }` (push token register/update)

```ts
interface Notification {
  _id: string;
  title: string;
  body: string;
  type: string; // e.g. "OFFER" | "RESTAURANT" | "SYSTEM" (deep-link routing ke liye)
  isRead: boolean;
  createdAt: string;
}
```

### 3.4 (Optional) Social Login — `@Public`

- `POST /auth/google` → body `{ idToken }`
- `POST /auth/apple` → body `{ idToken }`
- Dono ka response wahi jo `/auth/signin` deta hai: `{ tokens: { accessToken, refreshToken }, user }`

---

## 4. Notes

- `GET /restaurants/:id` already `{ restaurant, offers }` deta hai — bas `restaurant` mein upar wale naye fields aur `offers[]` mein offer ke naye fields include kar do.
- Distance number app khud client-side compute karega (lat/lng + device geolocation se) — backend ko sirf coordinates dene hain.
- Saare naye fields backward-compatible rakho (purane clients na toote).
- Implement hone ke baad updated **Swagger / response examples** share karo taa ke mobile TypeScript interfaces exactly match karein.
