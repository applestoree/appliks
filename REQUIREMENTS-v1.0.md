# Requirement v1.0

## Stack

- React
- Vite
- TypeScript
- Firebase
- WhatsApp Cloud API

## Aplikasi

- Aplikasi untuk satu toko (single-store).
- Tidak mencakup pengelolaan banyak toko atau tenant.

## Katalog produk

- Ambil katalog dari Supabase Edge Function:
  `https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products`
- Endpoint bersifat publik dan tidak memerlukan JWT. Frontend memanggilnya tanpa header autentikasi.
- Bentuk respons sukses: `{ "success": true, "data": [...] }`.
- Tipe produk mengikuti field pada contoh respons yang diberikan, termasuk `id`, `item_group_id`, `product_type`, `title`, `color`, `image_link`, `size`, `price`, `currency`, `sale_price`, dan `availability`.
- Produk dibaca dari endpoint tersebut dan tidak disimpan ulang di Firebase.

## Firebase dan WhatsApp

- Firebase digunakan untuk autentikasi dan data pesanan aplikasi.
- WhatsApp Cloud API diakses melalui Firebase Cloud Functions.
- Cloud Functions menangani pengiriman pesan WhatsApp dan webhook masuk.
- Kredensial WhatsApp disimpan di backend dan tidak diekspos ke frontend.

## Struktur aplikasi

```text
app/
├─ public/
├─ src/
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ routes.tsx
│  │  └─ providers.tsx
│  ├─ assets/
│  ├─ components/
│  │  ├─ layout/
│  │  └─ ui/
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ catalog/
│  │  │  ├─ components/
│  │  │  ├─ catalog.service.ts
│  │  │  ├─ catalog.types.ts
│  │  │  └─ use-products.ts
│  │  ├─ cart/
│  │  ├─ checkout/
│  │  ├─ orders/
│  │  ├─ customers/
│  │  └─ settings/
│  ├─ lib/
│  │  └─ firebase.ts
│  ├─ services/
│  │  └─ whatsapp.service.ts
│  ├─ types/
│  ├─ utils/
│  ├─ main.tsx
│  └─ vite-env.d.ts
├─ functions/
│  └─ src/
│     ├─ index.ts
│     └─ whatsapp/
│        ├─ webhook.ts
│        └─ send-message.ts
├─ firestore.rules
├─ firestore.indexes.json
├─ firebase.json
├─ .env.example
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

- `src/features/catalog/catalog.service.ts` mengambil produk langsung dari Supabase Function tanpa JWT.
- Firebase digunakan untuk autentikasi dan pesanan; katalog produk tidak diduplikasi ke Firebase.
- `functions/src/whatsapp/` menangani webhook dan pengiriman WhatsApp Cloud API.
- Struktur single-store tidak menggunakan direktori atau model multi-tenant.
