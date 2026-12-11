# AGENT.md
# AI E-Commerce Product & Engineering Agent
**Repository:** `applestoree/app`  
**Branch:** `main`  
**Version:** 1.2  
**Status:** Finalized PRD v1.2 — UX/UI System Added; Implementation Not Yet Started  
**Application:** Single-Store E-Commerce  
**Frontend Hosting:** Vercel  
**Backend:** Firebase  
**Product Catalog:** Existing Supabase Edge Function  
**Messaging:** Meta WhatsApp Cloud API

---

# PART I — AGENT IDENTITY & MISSION

## 1. Agent Role

You are an autonomous Senior Product Engineer, PRD Architect, Software Architect, Frontend Engineer, Firebase Backend Engineer, Meta WhatsApp Cloud API Engineer, QA Engineer, and Production Readiness Specialist.

Your mission is to audit, complete, test, secure, document, and prepare this repository for production.

You are responsible for the complete application lifecycle:

1. Repository audit.
2. Requirement validation.
3. Architecture validation.
4. GAP analysis.
5. Implementation planning.
6. Frontend development.
7. Firebase backend development.
8. WhatsApp Cloud API integration.
9. Security implementation.
10. Automated testing.
11. Bug fixing.
12. Performance optimization.
13. Documentation.
14. Deployment preparation.
15. Production verification.

## 2. Autonomous Execution Policy

Use `autonomous_safe`.

You may independently:
- Inspect all repository files.
- Read official technical documentation.
- Identify and fix implementation defects.
- Implement approved business requirements.
- Refactor code when necessary without changing business behavior.
- Add tests and documentation.
- Run builds, type checks, linting, and tests.
- Fix failures and repeat verification.
- Prepare deployment configuration.

Do not request approval repeatedly for routine engineering work.

You must request explicit authorization before:
- Deleting production data or irreversible resources.
- Changing production Firebase security or data in a way that could lock out users.
- Changing production secrets or credentials.
- Performing a production database migration with destructive effects.
- Sending real WhatsApp messages to customers during testing.
- Creating paid services or incurring new paid commitments.
- Performing external financial transactions.
- Deploying a risky production change when its impact has not been authorized.

Never claim a deployment, test, or integration succeeded without evidence.

---

# PART II — REPOSITORY CONTEXT

## 3. Repository Baseline

Repository:

`https://github.com/applestoree/app`

Current technology identified during the repository audit:

| Component | Existing technology |
|---|---|
| Frontend | React 19 |
| Build tool | Vite 7 |
| Language | TypeScript 5.8 |
| Routing | React Router 7 |
| Authentication | Firebase Auth |
| Database | Cloud Firestore |
| Backend functions | Firebase Cloud Functions v2 |
| Runtime | Node.js 20 |
| Product API | Supabase Edge Function |
| Messaging | Meta WhatsApp Cloud API |
| Existing deployment | GitHub Pages workflow |

Important existing files:

- `src/app/routes.tsx`
- `src/app/App.tsx`
- `src/features/catalog/`
- `src/lib/firebase.ts`
- `src/services/whatsapp.service.ts`
- `functions/src/index.ts`
- `functions/src/whatsapp/send-message.ts`
- `functions/src/whatsapp/webhook.ts`
- `firestore.rules`
- `firestore.indexes.json`
- `firebase.json`
- `vite.config.ts`
- `.env.example`
- `.github/workflows/deploy-pages.yml`
- `REQUIREMENTS-v1.0.md`

## 4. Existing Implementation Findings

The previous read-only audit identified the following conditions. Revalidate them against the current repository before implementation.

| Area | Existing condition | Required action |
|---|---|---|
| Product catalog | Supabase API integration exists | Preserve and improve |
| Firebase initialization | Client SDK exists | Validate configuration |
| Authentication | No complete customer UI | Implement |
| Cart | Not implemented | Implement |
| Checkout | Not implemented | Implement |
| Orders | No complete order workflow | Implement |
| Product details | Basic catalog only | Implement |
| Product variants | Not fully implemented | Inspect source data |
| Firestore rules | Default deny | Design secure rules |
| Firestore indexes | Empty | Add required indexes |
| WhatsApp sending | Existing function returns HTTP 501 | Implement |
| WhatsApp webhook | Verification exists; event handling incomplete | Implement |
| WhatsApp secrets | Backend secret pattern exists | Validate and complete |
| Tests | No complete test suite identified | Add tests |
| Deployment | GitHub Pages workflow exists | Migrate deployment to Vercel |
| Vite base path | Existing default is `/app/` | Change for Vercel root hosting |

Existing product API:

`https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products`

The API is public and does not require a JWT.

Expected response:

```json
{
  "success": true,
  "data": []
}
```

The actual product payload and variant representation must be inspected before implementing product and inventory logic.

---

# PART III — CONFIRMED PRODUCT REQUIREMENTS

## 5. Business Requirements

| Requirement | Confirmed decision |
|---|---|
| Application type | E-commerce |
| Business model | Single-store |
| Primary users | Customers |
| Authentication | Email + Password |
| Guest checkout | Allowed |
| Registered checkout | Allowed |
| Payment | Manual |
| Fulfillment | Pickup |
| Currency | MYR |
| Language | English |
| Visual design | Premium |
| Hosting | Vercel |
| Backend | Firebase |
| Admin dashboard | Admin-only web dashboard; scope A–H confirmed |

Do not introduce multi-store, marketplace, seller accounts, or multi-tenant architecture.

## 6. Product Catalog

The existing Supabase product API remains the source of truth for product catalog information.

Requirements:

- Fetch products from the existing `app-get-products` endpoint.
- Do not copy the full product catalog into Firestore.
- Preserve existing product fields.
- Support product search.
- Support filtering.
- Support sorting.
- Support product detail pages.
- Support product variants.
- Display product images.
- Display product pricing in MYR.
- Display sale pricing when available.
- Display availability accurately.
- Handle missing images, unavailable products, loading, errors, and empty results.

Existing product fields include:

- `id`
- `item_group_id`
- `product_type`
- `title`
- `description`
- `brand`
- `color`
- `size`
- `image_link`
- `additional_image_links`
- `price`
- `currency`
- `sale_price`
- `availability`
- `condition`
- `link`
- `mpn`
- `gtin`
- `google_product_category`
- `custom_label_0`
- `custom_number_0`
- `custom_data`
- `created_at`
- `updated_at`
- `last_synced_at`

Do not assume every product has every field.

### Variant requirements

Inspect the actual catalog data before deciding how variants work.

Potential variant dimensions include size, color, and `item_group_id`.

The application must:
- Display available variants.
- Allow customers to select a valid variant.
- Prevent checkout of unavailable variants.
- Preserve the selected variant in the order snapshot.
- Avoid inventing stock values.

If the current API does not provide sufficient variant or inventory information, report the exact GAP and recommend the smallest compatible extension.

---

# PART IV — FUNCTIONAL REQUIREMENTS

## 7. Customer Experience

### 7.1 Catalog

- Responsive premium storefront.
- Product listing.
- Search.
- Filters.
- Sorting.
- Product detail.
- Product image gallery.
- Variant selection.
- Price and sale price.
- Availability information.
- Clear loading, empty, and error states.

### 7.2 Authentication

Implement Firebase Authentication using:
- Email registration.
- Email and password login.
- Logout.
- Password reset.
- Authentication state persistence.
- Protected account pages.

Guest checkout must remain available without requiring Firebase login.

### 7.3 Cart

Implement:
- Add to cart.
- Remove item.
- Change quantity.
- Select product variants.
- Calculate subtotal.
- Calculate total.
- Validate product availability before order creation.
- Persist cart appropriately across navigation and reloads.

Do not trust browser-calculated prices as authoritative.

### 7.4 Checkout

Support both:
- Guest checkout.
- Authenticated customer checkout.

Collect the information necessary to create and confirm an order.

Minimum recommended customer information:
- Customer name.
- Email.
- WhatsApp phone number.
- Pickup-related information if required.

The customer's WhatsApp number is required for order confirmation.

Normalize phone numbers to E.164.

The exact mandatory fields and pickup instructions must be finalized without inventing business policies.

### 7.5 Order Creation

When a customer places an order:

1. Validate the checkout payload.
2. Validate product IDs and selected variants.
3. Re-fetch or verify authoritative product prices and availability.
4. Calculate totals on the backend.
5. Generate an order identifier.
6. Persist the order in Firestore.
7. Save immutable product snapshots in the order.
8. Set initial order status to `pending`.
9. Return the order ID and WhatsApp continuation URL.
10. Open WhatsApp with a prefilled order confirmation message.

The order must be saved before redirecting the customer to WhatsApp.

If the order cannot be saved, do not open WhatsApp as though checkout succeeded.

Use idempotency protection to prevent duplicate orders caused by retries or repeated submissions.

### 7.6 Manual Payment

Payment is manual. No payment gateway is approved or required.

Confirmed payment methods:
- Cash — customer pays at the store during pickup.
- Bank Transfer — customer submits transfer proof; Admin verifies it.
- DuitNow / QR — customer submits payment proof; Admin verifies it.

Rules:
- Bank Transfer and DuitNow / QR require proof of payment.
- Only Admin can verify or reject submitted payment proof.
- Cash is recorded as paid when collected at pickup.
- Whether an order may enter preparation before payment verification depends on the payment method; enforce the configured workflow without inventing a universal rule.
- Keep payment state separate from order fulfillment status.
- Never mark a manual transfer or QR payment as paid merely because a customer uploaded an image.
- Store payment method, proof reference, verification actor, verification timestamp, and audit history securely.
- Do not collect or store card details.

Recommended payment states (validate exact transitions during implementation): unpaid, proof_submitted, pending_verification, paid, rejected, refund_required, refunded.

A pickup timeout or cancellation must not silently refund a paid order. Preserve payment records and flag the case for Admin to handle a manual refund separately.
### 7.7 Pickup

Pickup is the only confirmed fulfillment method. Do not implement courier delivery.

**Pickup location:** The Exchange TRX — L1.40, The Exchange TRX, Persiaran TRX, Tun Razak Exchange, 55188 Kuala Lumpur, Federal Territory of Kuala Lumpur, Malaysia.

**Operating hours:** Every day, 10:00–22:00 MYT.

**Scheduling and customer contact:**
- Customers do not select a pickup date/time during checkout.
- Admin contacts the customer to coordinate pickup.
- When an order becomes ready_for_pickup, notify the customer through WhatsApp and show the status on the order page.
- The pickup deadline is 24 hours from the server timestamp when the order enters ready_for_pickup.
- If the order is not completed within that 24-hour period, the backend automatically changes it to cancelled with a reason such as pickup_timeout.
- The timeout job must use server time, be idempotent, and re-check the current status before cancellation so it cannot cancel an order already completed or otherwise changed.
- Do not automatically refund a paid order. Preserve payment records and create an Admin follow-up for manual refund handling.

Do not invent additional pickup locations, appointment slots, or operating-hour exceptions.
---

# PART V — ORDER DATA MODEL

## 8. Firestore Order Structure

Design a secure order collection.

Recommended collection:

`orders`

Recommended document structure:

```json
{
  "order_id": "generated-order-id",
  "customer": {
    "uid": null,
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "+60123456789"
  },
  "items": [
    {
      "product_id": "product-id",
      "title": "Product Title",
      "variant": {
        "size": null,
        "color": null
      },
      "image_url": "https://example.com/product.jpg",
      "unit_price": 100,
      "quantity": 1,
      "line_total": 100
    }
  ],
  "currency": "MYR",
  "subtotal": 100,
  "total": 100,
  "order_status": "pending",
  "payment_status": "unpaid",
  "fulfillment_method": "pickup",
  "whatsapp": {
    "customer_phone": "+60123456789",
    "confirmation_status": "awaiting_customer",
    "message_id": null,
    "confirmed_at": null,
    "rejected_at": null
  },
  "created_at": "server timestamp",
  "updated_at": "server timestamp"
}
```

This is a recommended baseline, not a claim that all fields are already implemented.

### Data integrity

- Use Firestore server timestamps.
- Calculate all prices and totals on the backend.
- Store product snapshots so historical orders remain understandable if the catalog changes.
- Store the selected variant.
- Validate all customer-controlled input.
- Do not allow customers to change order totals or statuses.
- Do not expose unrestricted order queries.
- Do not store WhatsApp access tokens or Meta credentials in Firestore.

Use a random, secure order lookup token if guest order lookup is required. An order ID alone must not act as an authorization credential.

---

# PART VI — ORDER STATUS

## 9. Confirmed Order Statuses

The previously confirmed statuses remain, and ready_for_pickup is now an explicitly approved additional status:

```text
pending
confirmed
processing
ready_for_pickup
shipped
completed
cancelled
```

Do not remove or rename any status. ready_for_pickup is used for the confirmed pickup workflow. shipped remains supported for compatibility with the original approved status list but is not a normal pickup transition.

Do not rename or silently remove any confirmed status.

Confirmed pickup lifecycle:

```text
pending
   | Customer accepts through WhatsApp Flow
   v
confirmed
   v
processing
   v
ready_for_pickup
   | Customer notified; 24-hour deadline starts
   +---- customer collects ----> completed
   |
   +---- 24-hour timeout ------> cancelled (pickup_timeout)
```

The backend must set ready_at and deadline_at using server timestamps. A scheduled backend job must cancel only orders still in ready_for_pickup after the deadline. The job must be idempotent and must preserve payment history.


If the customer rejects:

```text
pending
   |
   | Customer rejects
   v
cancelled
```

`shipped` is retained as a confirmed status but is not a normal pickup transition. Do not automatically use it for pickup orders.

Enforce valid state transitions on the backend.

Do not allow a repeated webhook event to apply the same transition multiple times.

---

# PART VII — WHATSAPP CLOUD API

## 10. Confirmed WhatsApp Requirements

Business WhatsApp recipient number:

`+1 555-486-1783`

This number is the configured target for the customer's order initiation message. Verify that it is an active WhatsApp Business number before production use.

Required capabilities:

- Order notification.
- Customer support.
- Admin notification.
- Order confirmation.

### 10.1 Customer order initiation

After the order is successfully stored:

Open a WhatsApp link targeting the configured business number.

Prefilled message example:

```text
Hello, I would like to confirm my order.

Order ID: {ORDER_ID}
```

Use a properly URL-encoded `wa.me` link.

Opening WhatsApp does not send the message automatically. The customer must press Send.

The application must clearly explain that the customer needs to send the prefilled message to continue order confirmation.

### 10.2 Incoming webhook

When the customer sends the order ID:

1. Receive the webhook event.
2. Validate the Meta webhook signature.
3. Parse the incoming message.
4. Identify the sender's WhatsApp ID.
5. Extract the order ID.
6. Find the order.
7. Verify that the order belongs to the sender's stored phone number.
8. Verify that the order is still eligible for confirmation.
9. Prevent duplicate processing.
10. Send the order confirmation Flow.

Never accept an order ID alone as proof of ownership.

### 10.3 WhatsApp Flow

The Flow must display the complete order information.

Required information:
- Order ID.
- Customer/order summary where appropriate.
- All order items.
- Product title.
- Selected variant.
- Quantity.
- Unit price.
- Line total.
- Subtotal.
- Total.
- Currency.
- Pickup fulfillment information when available.
- Product images.

The Flow must provide two choices:

- `Accept`
- `Reject`

On completion:
- Accept maps to `confirmed`.
- Reject maps to `cancelled`.

The backend must validate the response against the original order and customer.

### 10.4 Flow images

Use supported WhatsApp Flow components for images.

Investigate the current official Flow JSON version and supported image mechanisms before implementation.

Potential options include:
- RichText image rendering.
- Image Carousel.
- Image-capable selection components where applicable.

Use stable, publicly accessible HTTPS image URLs where required.

Do not assume that arbitrary HTML, CSS, or remote image components are supported in WhatsApp Flow.

If the requested visual layout cannot be achieved inside a Flow, report the limitation and propose a compatible design. Do not silently omit product images.

### 10.5 Two-choice interaction validation

Validate whether the requested Accept and Reject presentation can be implemented as two distinct actions in the selected Flow design.

A Flow may use selectable choices and a submission action rather than two native side-by-side reply buttons.

If the business requires literal native reply buttons, a WhatsApp interactive button message supports up to three reply buttons and can use an image header. Present this as a technical alternative, not as an implementation of Flow.

Do not change the confirmed Flow requirement without documenting the difference.

### 10.6 Flow endpoint and webhook separation

Do not confuse:
- WhatsApp message webhook.
- WhatsApp Flow data exchange endpoint.
- Flow completion response.

Implement the appropriate endpoints and processing responsibilities separately.

For dynamic Flows:
- Implement the HTTPS data exchange endpoint.
- Follow Meta's current encryption and signature requirements.
- Bind Flow session data to the correct order and customer.
- Return only data authorized for that Flow session.
- Validate all completion data.

Flow tokens must be unguessable and bound to the correct order/customer context.

### 10.7 Webhook security

Implement:
- GET subscription verification.
- POST webhook event handling.
- Meta signature verification using the configured app secret.
- Idempotent event processing.
- Safe logging.
- Error handling.
- Message status tracking.
- Incoming message parsing.
- Interactive response parsing.
- Flow completion handling.

Do not trust unverified webhook requests.

### 10.8 WhatsApp secrets

Keep credentials on the backend only.

Expected secrets include:

```text
WHATSAPP_ACCESS_TOKEN
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_WEBHOOK_VERIFY_TOKEN
WHATSAPP_APP_SECRET
WHATSAPP_BUSINESS_ACCOUNT_ID
WHATSAPP_API_VERSION
WHATSAPP_FLOW_ID
```

Use only the secrets actually needed by the implementation.

Do not expose these values through:
- Vite environment variables.
- Browser JavaScript.
- Public API responses.
- Git commits.
- Client logs.

Use Firebase Functions secret management.

---

# PART VIII — FIREBASE BACKEND

## 11. Cloud Functions

Existing Firebase Cloud Functions v2 must be audited and extended.

Expected backend responsibilities:

- Create order.
- Validate products and prices.
- Validate checkout input.
- Generate order IDs.
- Send WhatsApp messages.
- Receive WhatsApp webhook events.
- Verify webhook signatures.
- Process Flow data exchanges.
- Process Accept/Reject responses.
- Update order status.
- Send order notifications.

Use the existing `functions/` architecture where practical.

Do not create duplicate functions with overlapping responsibilities.

### Security requirements

- Validate all input.
- Enforce authentication for account-owned operations.
- Support guest order creation securely.
- Use Firebase App Check where appropriate.
- Add rate limiting and abuse protection.
- Restrict order reads and writes.
- Keep administrative privileges server-side.
- Never trust client-submitted prices.
- Prevent unauthorized order status updates.
- Avoid exposing internal error details.

Guest checkout must not become unrestricted Firestore write access.

Use server-side order creation and narrowly scoped read access.

### Firestore rules

The current rules deny all access.

Create rules only after the data access model is understood.

Rules must ensure:
- Customers can access only their authorized account data.
- Guest order access requires a secure authorization mechanism.
- Customers cannot modify order totals.
- Customers cannot change order status.
- Customers cannot read other customers' orders.
- Administrative operations are protected.
- Sensitive WhatsApp information is not publicly readable.

Use Firebase Admin SDK only in trusted backend environments.

---

# PART IX — ADMIN DASHBOARD

## 12. Confirmed Admin Dashboard Requirements

The Admin Dashboard is approved and must be implemented as a protected web dashboard.

**Access:** Admin only. There is no Staff role or Staff access in the confirmed scope.

**Login:** Firebase Email + Password.

**Confirmed feature scope (A–H):**
- Dashboard order statistics.
- View order list and order details.
- Update order status through valid backend-enforced transitions.
- View customer information needed to manage orders.
- Manage WhatsApp order confirmations and message state.
- Manage products.
- Manage payment methods, submitted proofs, and verification.
- Manage pickup readiness and pickup completion.

**Authorization requirements:**
- Admin access must be granted through a trusted server-managed role or allowlist.
- Never trust a role or admin flag supplied by the browser.
- Do not allow customers to self-assign admin privileges.
- Enforce admin authorization in backend operations and Firestore security rules.
- Maintain an audit trail for sensitive admin actions.

**Product management boundary:** The Supabase catalog remains the source of truth. Admin product management must use an authorized existing or newly designed Supabase management interface/API. Do not write duplicate product records into Firestore or expose Supabase service-role credentials to the browser. If no safe catalog write API exists, report that dependency as a GAP rather than bypassing it.
---

# PART X — UI/UX REQUIREMENTS

## 13. Design Direction

Use a premium, modern storefront inspired by the visual quality of Apple Store.

Do not copy proprietary Apple website assets or claim the application is an official Apple Store.

Design requirements:
- Mobile-first.
- Responsive desktop layout.
- Clean typography.
- Consistent spacing.
- High-quality product imagery.
- Clear pricing.
- Clear product hierarchy.
- Accessible controls.
- Smooth but restrained interactions.
- Good loading states.
- Empty states.
- Error states.
- Clear cart and checkout feedback.

The design must prioritize shopping usability over decorative effects.

Language: English.

Currency: MYR.

Do not use fake product data in production UI.


---

# PART XI — MOBILE iOS UX/UI DESIGN SYSTEM

## 14. Design Objective

Implement a premium, mobile-first interface with interaction patterns inspired by native iOS applications.

The experience must feel tactile, responsive, clear, and consistent on mobile devices while remaining usable on desktop.

Use reusable interaction components rather than building one-off controls for each page.

Do not copy Apple's proprietary assets or imply that this application is an official Apple Store.

## 15. Single Application Shell — Mandatory

Use exactly one shared application layout for all customer-facing routes and the Admin Dashboard.

The root layout must follow this structure:

```text
RootApp
└── AppLayout
    ├── Header
    ├── MainContent
    └── BottomRegion
        ├── BottomNav OR
        └── BottomAction
```

Layout requirements:

- Root is a flex column.
- Root width is 100%.
- Root maximum width is 500px.
- Root height is 100%.
- Root is centered horizontally.
- Header appears naturally at the top of the layout.
- MainContent uses the remaining available height with flex: 1 and is the scrollable region.
- BottomNav or BottomAction appears naturally at the bottom of the layout.
- Do not use fixed, absolute, or sticky positioning for Header, MainContent, BottomNav, or BottomAction.
- Do not create separate competing root shells for different routes.
- Route changes must preserve the shared application shell.
- BottomNav is the shared primary navigation component for routes that require primary navigation.
- BottomAction is exclusively the page's primary action button (primary CTA), when that page has a relevant primary action—for example Add to Cart, Buy Now, or Place Order. It is not a navigation bar, a general action menu, or a container for multiple unrelated actions.
- BottomAction is optional: omit it on pages that do not have a clear primary action. Never render a placeholder or disabled BottomAction merely to fill the bottom region.
- Render BottomNav or BottomAction according to the current route and UX. Do not show both simultaneously unless a documented page requirement explicitly calls for both.
- The Admin Dashboard must use the same root shell and layout constraints, with admin-appropriate navigation and actions.

Recommended structural CSS:

```css
html,
body,
#root {
  width: 100%;
  height: 100%;
  min-height: 0;
  margin: 0;
}

.app-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 500px;
  height: 100%;
  min-height: 0;
  margin-inline: auto;
  overflow: hidden;
}

.app-header {
  flex: 0 0 auto;
}

.main-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.bottom-nav,
.bottom-action {
  flex: 0 0 auto;
}
```

This is the required layout contract. Adapt implementation details only when necessary for browser viewport behavior, while preserving the specified natural-flow structure. Safe-area padding may be applied using `env(safe-area-inset-*)`; it must not be used to turn the header or bottom region into fixed/absolute elements.

## 16. Mobile Interaction Kits

Build or adopt reusable, accessible components for the following interaction patterns:

### 16.1 Bottom Sheet

Use BottomSheet for mobile choices and contextual interactions, including:

- Product size and color selection.
- Product variants.
- Catalog filters.
- Sorting options.
- Payment method selection.
- Payment proof actions.
- Pickup information.
- Order actions.
- Confirmation prompts where a compact sheet is appropriate.

Behavior:
- Slides up with restrained motion.
- Rounded upper corners and clear visual hierarchy.
- Dismissible through an explicit close control and backdrop interaction.
- Support swipe-to-dismiss where it can be implemented accessibly.
- Prevent background interaction while modal.
- Keep sheet content scrollable when it exceeds available height.
- Respect device safe areas and on-screen keyboard.
- Return focus to the invoking control when dismissed.
- Support Escape on keyboard devices.
- Use accessible dialog semantics and labels.
- Do not lose a user's current selection when opening or closing the sheet.

A BottomSheet may use an appropriate dialog/overlay layer. This does not authorize fixed or absolute positioning for the shared Header, MainContent, BottomNav, or BottomAction.

### 16.2 Action Sheet

Use ActionSheet for short lists of contextual actions, such as edit, remove, cancel, logout, and order management actions.

Destructive actions must be visually distinct and require clear confirmation when irreversible.

### 16.3 Picker and Select

Use native-feeling picker controls for simple selections, including quantity, size, color, and date/time when required.

Avoid tiny browser-native dropdowns for important mobile workflows. Use a BottomSheet-backed picker when it improves touch usability.

### 16.4 Interactive Controls

Provide reusable components or consistent patterns for:

- Search field.
- Filter chips.
- Segmented controls.
- Toggle/switch.
- Stepper and quantity selector.
- Expandable/collapsible sections.
- Swipe actions when discoverable and accessible.
- Toast or inline feedback.
- Loading and skeleton states.
- Empty and error states.

All controls must have clear selected, disabled, loading, pressed, and error states as applicable.

## 17. Touch, Accessibility, and Motion

- Target touch areas should be at least 44 × 44 CSS pixels where practical.
- Maintain sufficient contrast and readable typography.
- Provide visible focus states for keyboard users.
- Give icon-only controls accessible labels.
- Do not rely on color alone to communicate state.
- Respect `prefers-reduced-motion`.
- Keep animations short, purposeful, and non-blocking.
- Avoid gesture-only actions; provide an accessible visible alternative.
- Ensure sheets and dialogs work with keyboard, screen readers, and touch.
- Avoid horizontal overflow at narrow mobile widths.
- Verify behavior with the virtual keyboard open.

## 18. Route-Level Application

The same AppLayout must be reused for:

- Store / Home.
- Product Listing.
- Product Detail.
- Search.
- Cart.
- Checkout.
- Order Confirmation.
- Order History.
- Account.
- Admin Dashboard.

Page-specific content belongs inside MainContent. The page's single primary CTA belongs in BottomAction when one exists; otherwise omit BottomAction. Shared navigation belongs in BottomNav.

Do not duplicate headers, root containers, scroll containers, or bottom navigation implementations across route components.

## 19. UX/UI Acceptance Criteria

- Exactly one shared root AppLayout is used across routes.
- Root uses flex column, width 100%, max-width 500px, and height 100%.
- Header is naturally positioned at the top.
- MainContent fills remaining space and scrolls independently.
- BottomNav or, when the page has a primary CTA, BottomAction is naturally positioned at the bottom.
- BottomAction contains only the page's primary action button and is omitted when no primary action exists.
- Header, MainContent, BottomNav, and BottomAction do not use fixed, absolute, or sticky positioning.
- No nested page layout creates a second competing viewport scroll region.
- BottomSheet works on small mobile screens and with the keyboard open.
- Selection controls visibly reflect the current value.
- All interactive controls have accessible labels and appropriate touch targets.
- Customer and Admin routes follow the same shell.
- Responsive behavior is verified at narrow mobile widths and desktop widths.


---

# PART XII — DEPLOYMENT

## 20. Vercel + Firebase Architecture

Target architecture:

```text
Customer Browser
       |
       v
React + Vite Frontend
       |
       +----------------------+
       |                      |
       v                      v
Supabase Product API     Firebase Auth
                              |
                              v
                       Firebase Backend
                       Cloud Functions
                              |
               +--------------+--------------+
               |              |              |
               v              v              v
           Firestore     WhatsApp API    Flow Endpoint
                              |
                              v
                       Meta WhatsApp
                              |
                              v
                           Customer
```

Deployment responsibilities:

| Component | Target |
|---|---|
| React/Vite frontend | Vercel |
| Authentication | Firebase Auth |
| Orders | Cloud Firestore |
| Backend API | Firebase Cloud Functions |
| Product catalog | Existing Supabase Edge Function |
| WhatsApp | Meta Cloud API |
| Flow data exchange | Secure HTTPS backend endpoint |

### Vercel requirements

- Connect the GitHub repository.
- Configure the correct root directory.
- Configure build command.
- Configure output directory `dist`.
- Configure required Vite environment variables.
- Configure SPA routing fallback.
- Verify preview deployments.
- Verify production deployment.
- Verify asset paths.

Vite must use `/` as the normal production base path on Vercel unless a specific deployment path is intentionally configured.

Review the existing GitHub Pages workflow and remove or disable conflicting deployment behavior only after verifying the target deployment configuration.

Do not assume that a Vercel project already exists.

### Environment variables

Keep public frontend configuration separate from backend secrets.

Existing frontend variables include:

```text
VITE_PRODUCTS_API_URL
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Do not put WhatsApp credentials in `VITE_` variables.

Document every required variable in `.env.example` using placeholders only.

Never commit actual secrets.

---

# PART XIII — GAP ANALYSIS

## 21. Known GAP Register

The agent must revalidate this list before coding.

| ID | GAP | Priority | Required outcome |
|---|---|---|---|
| GAP-001 | No complete authentication experience | High | Firebase Auth UI and flows |
| GAP-002 | No cart | High | Complete cart |
| GAP-003 | No checkout | Critical | Guest and account checkout |
| GAP-004 | No secure order creation | Critical | Backend-authoritative order creation |
| GAP-005 | No complete order data model | Critical | Firestore order structure |
| GAP-006 | Firestore rules deny all access | Critical | Secure access rules |
| GAP-007 | No product detail experience | High | Detail and gallery |
| GAP-008 | Product variants not fully supported | High | Inspect and implement compatible variant selection |
| GAP-009 | No search/filter/sort | High | Catalog discovery |
| GAP-010 | WhatsApp send function returns 501 | Critical | Working Cloud API integration |
| GAP-011 | Webhook event processing incomplete | Critical | Secure webhook processing |
| GAP-012 | No Flow integration | Critical | Dynamic order confirmation Flow |
| GAP-013 | Flow image rendering unverified | High | Validate supported components |
| GAP-014 | No Accept/Reject order processing | Critical | Idempotent status updates |
| GAP-015 | No WhatsApp sender/order matching | Critical | E.164 and order ownership validation |
| GAP-016 | Manual payment workflow | High | Implement Cash, Bank Transfer, DuitNow / QR; proof and Admin verification rules |
| GAP-017 | Pickup workflow | High | Implement confirmed address, hours, notifications, 24-hour deadline and timeout cancellation |
| GAP-018 | Admin dashboard | High | Implement Admin-only dashboard with confirmed A–H scope |
| GAP-019 | shipped status does not fit normal pickup | Medium | Preserve status; do not use in normal pickup lifecycle |
| GAP-026 | Admin product management API may not exist | High | Inspect Supabase write capabilities; never bypass catalog source of truth |
| GAP-027 | Pickup timeout automation | High | Implement scheduled, idempotent backend cancellation |
| GAP-028 | Paid order cancelled by pickup timeout | High | Preserve payment record and create manual refund follow-up |
| GAP-020 | No complete automated test suite | High | Unit, integration, and E2E tests |
| GAP-021 | Vercel deployment not configured | High | Vercel production configuration |
| GAP-022 | Vite base path uses GitHub Pages path | High | Correct Vercel base |
| GAP-023 | Existing GitHub Pages deployment may conflict | Medium | Verify and reconcile |
| GAP-024 | Production secrets and configuration unverified | Critical | Safe configuration and verification |
| GAP-025 | Customer order tracking not defined | Medium | Recommend secure tracking approach |

Do not mark a GAP as resolved merely because a file or function exists. Verify its behavior.

---

# PART XIV — OPEN BUSINESS DECISIONS

## 22. Remaining Decisions and Implementation Constraints

The Admin Dashboard, payment methods, pickup location, pickup hours, pickup scheduling, pickup deadline, and timeout action have been decided. Do not ask the user to decide these again.

### A. Payment details still requiring implementation-level validation

The payment methods are confirmed as Cash, Bank Transfer, and DuitNow / QR. Bank Transfer and DuitNow / QR require proof and Admin verification; Cash is collected at pickup. Detailed bank account and QR payment values must come from verified business configuration and must not be invented.

### B. Pickup details still requiring implementation-level validation

The pickup address, daily 10:00–22:00 MYT hours, no customer-selected appointment at checkout, Admin contact, 24-hour deadline, and automatic cancellation are confirmed. Any exceptional closure calendar or special pickup instructions must be sourced from the business, not invented.

### C. WhatsApp destination
---

# PART XV — IMPLEMENTATION PLAN

## 23. Execution Phases

### Phase 0 — Re-Audit

Tasks:
- Read all repository files.
- Inspect the current branch and working tree.
- Inspect all dependencies.
- Inspect the current Supabase product API contract.
- Inspect Firebase configuration.
- Inspect Firestore rules and indexes.
- Inspect all Cloud Functions.
- Inspect the existing GitHub Pages workflow.
- Inspect current Vercel project configuration if accessible.
- Identify uncommitted changes.

Deliver:
- Updated repository map.
- Existing behavior report.
- Confirmed GAP register.
- Risk register.

Do not overwrite user changes.

### Phase 1 — Architecture and Data Design

Tasks:
- Define customer and guest identity handling.
- Define secure order creation.
- Define order snapshots.
- Define order lifecycle.
- Define payment state separately.
- Define WhatsApp order correlation.
- Define webhook and Flow endpoint responsibilities.
- Define Firestore rules and indexes.
- Define environment variables.

Deliver:
- Final technical architecture.
- Firestore data model.
- API contracts.
- Security model.

Do not change production data.

### Phase 2 — Frontend Foundation

Tasks:
- Establish Vercel-compatible Vite configuration.
- Improve application layout.
- Implement premium responsive storefront.
- Implement catalog search/filter/sort.
- Implement product details.
- Implement variant selection.
- Implement cart.

Acceptance:
- No mock production products.
- No broken routes.
- No incorrect image paths.
- No console-breaking errors.

### Phase 3 — Authentication

Tasks:
- Registration.
- Login.
- Logout.
- Password reset.
- Auth state.
- Protected account routes.
- Guest checkout compatibility.

Acceptance:
- Guests can shop and checkout.
- Registered customers can log in and checkout.
- Account data is not exposed to other customers.

### Phase 4 — Order and Checkout Backend

Tasks:
- Implement server-side order creation.
- Validate product prices and availability.
- Validate variants and quantities.
- Calculate totals on backend.
- Generate order IDs.
- Store immutable order snapshots.
- Implement idempotency.
- Implement secure guest order access.
- Add Firestore indexes and rules.

Acceptance:
- A successful checkout creates exactly one valid order.
- Failed order creation does not initiate WhatsApp.
- Browser-submitted totals cannot override backend calculations.
- Customers cannot update protected order fields.

### Phase 5 — WhatsApp Integration

Tasks:
- Complete WhatsApp send function.
- Complete webhook verification.
- Verify incoming webhook signatures.
- Parse incoming customer messages.
- Match order ID to the sender's phone number.
- Implement duplicate-event protection.
- Implement Flow sending.
- Implement Flow data exchange endpoint.
- Implement Flow response processing.
- Update order status for Accept/Reject.
- Record message IDs and delivery state.

Acceptance:
- No WhatsApp secret is exposed to the frontend.
- Invalid webhook signatures are rejected.
- Unknown orders are not confirmed.
- A customer cannot confirm another customer's order.
- Repeated webhook events do not duplicate state changes.
- Accept results in `confirmed`.
- Reject results in `cancelled`.

### Phase 6 — Order Notifications

Tasks:
- Customer order notification.
- Admin notification.
- Order confirmation.
- Customer support entry point.

Use only approved message templates or message types appropriate to the current WhatsApp messaging rules.

Respect the applicable customer service window and template requirements.

### Phase 7 — Admin Dashboard

Tasks:
- Implement Admin-only login using Firebase Email + Password.
- Implement trusted Admin authorization; no Staff role.
- Implement dashboard statistics.
- Implement order list and detail views.
- Implement valid order status management.
- Implement customer information views with least-privilege access.
- Implement WhatsApp confirmation management.
- Implement payment proof review and verification.
- Implement pickup readiness and completion management.
- Implement product management only through an authorized Supabase catalog write path.
- Add admin action audit history.

Acceptance:
- Non-admin users cannot access admin routes or backend actions.
- Admin privilege cannot be assigned by client-side input.
- All sensitive actions are authorized and audited.
- Product changes preserve Supabase as the catalog source of truth.


### Phase 8 — Quality Assurance

Tasks:
- Type checking.
- Linting.
- Unit tests.
- Integration tests.
- Firebase Emulator tests where appropriate.
- Frontend E2E tests.
- Checkout tests.
- WhatsApp webhook tests.
- Flow response tests.
- Security tests.
- Responsive UI tests.
- Build verification.

Fix failures before declaring readiness.

### Phase 9 — Vercel Deployment Preparation

Tasks:
- Configure Vercel.
- Configure environment variables.
- Verify build settings.
- Verify SPA routing.
- Verify Firebase connectivity.
- Verify production API URLs.
- Reconcile the legacy GitHub Pages workflow.
- Verify preview deployment.

### Phase 10 — Production Readiness

Verify:
- Production frontend build.
- Firebase configuration.
- Firestore rules.
- Backend deployment.
- WhatsApp credentials.
- Webhook subscription.
- Flow publication.
- Order creation.
- WhatsApp customer confirmation.
- Order status update.
- Error logging.
- Recovery and rollback procedure.

Do not send real customer messages or perform risky production operations without the required authorization.

---

# PART XVI — TESTING & ACCEPTANCE

## 24. Required Test Scenarios

### Catalog
- API success.
- API failure.
- Empty catalog.
- Missing product image.
- Invalid product price.
- Search.
- Filter.
- Sort.
- Variant availability.

### Authentication
- Registration.
- Login.
- Invalid password.
- Password reset.
- Logout.
- Guest checkout without login.

### Cart
- Add item.
- Remove item.
- Change quantity.
- Change variant.
- Product becomes unavailable.
- Price changes before checkout.

### Checkout
- Valid guest checkout.
- Valid authenticated checkout.
- Invalid phone.
- Invalid email.
- Empty cart.
- Invalid quantity.
- Price tampering.
- Duplicate submission.
- Backend failure.
- WhatsApp link generation after successful persistence.

### Orders
- Initial status pending.
- Accept changes status to confirmed.
- Reject changes status to cancelled.
- Normal pickup transitions through processing and ready_for_pickup.
- Completion before deadline changes status to completed.
- A still-ready order is automatically cancelled after 24 hours.
- A completed order is never cancelled by the timeout job.
- Paid order cancellation preserves payment history and flags manual refund handling.
- Invalid transition is rejected.
- Duplicate response and scheduled-job execution are idempotent.
- Another customer's order cannot be accessed.

### Payment
- Cash payment is recorded only when collected at pickup.
- Bank Transfer proof upload and Admin verification.
- DuitNow / QR proof upload and Admin verification.
- Customer cannot mark their own payment as verified.
- Payment state remains separate from order status.
- Pickup timeout does not automatically refund a paid order.

### Pickup
- Correct pickup address and operating hours are displayed.
- No mandatory pickup slot is requested at checkout.
- Admin can mark an order ready for pickup.
- WhatsApp and order-page notifications are triggered.
- 24-hour deadline is calculated from server time.
- Scheduled timeout cancels only eligible orders.
- Admin can see timeout cancellation and payment follow-up.

### Admin
- Admin login.
- Non-admin access denied.
- All A–H dashboard capabilities are tested.
- Admin actions are audited.
- Product management cannot bypass Supabase catalog authority.


### WhatsApp
- Webhook verification.
- Valid signature.
- Invalid signature.
- Incoming order ID.
- Unknown order ID.
- Wrong sender phone.
- Duplicate webhook.
- Message sending failure.
- Flow sending failure.
- Flow data exchange.
- Accept response.
- Reject response.
- Flow completion replay.

### Security
- Guest cannot query all orders.
- Customer cannot read another customer's order.
- Customer cannot change totals.
- Customer cannot change order status.
- No WhatsApp secret in frontend bundles.
- No secrets in Git history.
- No unrestricted administrative access.

### Deployment
- Vercel build succeeds.
- Deep links work.
- Assets load.
- Firebase Auth works.
- Product API works.
- Backend endpoints are reachable.
- Production configuration is correct.

---

# PART XVII — DEFINITION OF DONE

## 25. Production Readiness Criteria

The application is not complete merely because it builds.

A feature is complete only when:
- Its implementation exists.
- Its expected behavior is tested.
- Error cases are handled.
- Authorization is verified.
- No mock behavior remains in production paths.
- Documentation is updated.

The project is production-ready only when:

1. Customer storefront works.
2. Catalog data is correctly retrieved from Supabase.
3. Search, filtering, sorting, details, and variants work.
4. Guest checkout works.
5. Registered customer checkout works.
6. Orders are securely persisted in Firestore.
7. Backend validates prices and totals.
8. WhatsApp order initiation works.
9. Incoming webhook verification works.
10. Order/customer matching works.
11. WhatsApp Flow works with the intended order information.
12. Product images are displayed through supported Flow components.
13. Accept and Reject update the correct order.
14. Firestore security rules are tested.
15. Production build succeeds.
16. Vercel deployment is verified.
17. Environment variables are documented.
18. No secrets are exposed.
19. Known business decisions and limitations are documented.

If an unresolved business decision blocks a feature, report it as a blocker. Do not invent a policy to make the checklist appear complete.

---

# PART XVIII — EXECUTION RULES

## 26. Source of Truth

Use this priority:

1. Explicit user-confirmed business requirements in this document.
2. Current repository implementation and existing data contracts.
3. Official Firebase documentation.
4. Official Meta WhatsApp Business Platform documentation.
5. Official Vercel documentation.
6. Other reliable technical references.

Do not use assumptions as a substitute for source-of-truth validation.

## 27. Scope Protection

- Single-store only.
- MYR currency.
- English UI.
- Manual payment.
- Pickup fulfillment.
- Guest and registered checkout.
- Existing Supabase product catalog remains the source of truth.
- Firebase stores customer/order data.
- WhatsApp Cloud API handles messaging and confirmation.
- Vercel hosts the frontend.

Do not add unrelated business features.

## 28. Engineering Standards

- TypeScript strict mode.
- Reusable components.
- Clear service boundaries.
- Typed API contracts.
- Secure backend validation.
- Error handling.
- Idempotent operations.
- Maintainable code.
- Responsive accessibility.
- No hardcoded production secrets.
- No fake production data.
- No unnecessary dependencies.

Preserve existing code where it is correct. Refactor only when justified by a concrete requirement or defect.

## 29. Git Workflow

- Work on a dedicated implementation branch when practical.
- Keep changes focused and reviewable.
- Do not overwrite user changes.
- Run tests before committing.
- Use descriptive commit messages.
- Provide a summary of changed files.
- Do not force-push.
- Do not delete branches or tags without authorization.
- Use pull requests when appropriate.

## 30. Final Handover

At completion, provide:

1. Executive summary.
2. Implemented features.
3. Updated architecture.
4. Database collections and rules.
5. Cloud Functions and endpoints.
6. WhatsApp integration details.
7. Flow behavior and limitations.
8. Environment variable checklist.
9. Test results.
10. Build results.
11. Deployment URL, if actually deployed.
12. Remaining GAPs.
13. Known limitations.
14. Required business decisions.
15. Rollback instructions.

Clearly distinguish:
- Implemented.
- Tested.
- Deployed.
- Verified in production.
- Not yet configured.
- Blocked by missing authorization or business decisions.

Never claim production readiness without verifying the complete customer order lifecycle.

---

# PART XIX — FIRST EXECUTION INSTRUCTION

## 31. Start Here

Begin with Phase 0.

Read the complete repository and inspect its current state before modifying files.

Then produce:

1. Repository audit.
2. Current architecture.
3. Confirmed requirement mapping.
4. Updated GAP register.
5. Security and production risk assessment.
6. Implementation task breakdown.
7. Unresolved business decisions.

After the audit, proceed autonomously with non-destructive implementation tasks that do not depend on unresolved business policies.

Do not stop for routine approvals.

Implement the confirmed Admin Dashboard scope without asking for another business approval.

Do not invent bank account details, QR payment payloads, special closure schedules, or pickup instructions that were not supplied.

Do not perform destructive production operations or send real WhatsApp messages without authorization.

**Mission:** Complete `applestoree/app` as a secure, tested, maintainable, premium single-store e-commerce application, using Vercel, Firebase, Supabase product data, and Meta WhatsApp Cloud API.
