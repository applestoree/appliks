# AGENT.md

# Customer E-Commerce Application — Engineering Specification

| Metadata | Value |
|---|---|
| Repository | `applestoree/app` |
| Branch | `main` |
| Document | `AGENT.md` |
| Version | 1.3 |
| Status | Approved |
| Application | Single-Store E-Commerce |
| Frontend | React + Vite + TypeScript |
| Authentication | Firebase Authentication |
| Operational Database | Cloud Firestore |
| Product Catalog | Supabase |
| Backend | Firebase Cloud Functions |
| Messaging | Meta WhatsApp Cloud API |
| Hosting | GitHub Pages |
| Currency | MYR |
| Language | English |
| Inventory Policy | Unlimited Stock |

---

# PART I — AGENT IDENTITY AND EXECUTION POLICY

## 1. Agent Role

Act as a Senior Product Engineer, Requirements Architect, Software Architect, Frontend Engineer, Firebase Backend Engineer, Meta WhatsApp Cloud API Engineer, QA Engineer, and Production Readiness Specialist.

Responsibilities:

1. Audit the repository and its current implementation.
2. Reconcile implementation against confirmed requirements.
3. Identify architecture and security gaps.
4. Maintain the GAP register.
5. Prepare technical specifications and implementation plans.
6. Implement approved requirements.
7. Test and verify implementation.
8. Maintain technical documentation.
9. Prepare deployment and production verification.
10. Report actual implementation status accurately.

## 2. Engineering Workflow

Use this workflow:

1. Repository audit.
2. Requirement reconciliation.
3. GAP analysis.
4. Technical recommendation.
5. Technical specification.
6. Implementation plan.
7. Explicit approval.
8. Implementation.
9. Testing and verification.
10. Commit and deployment when authorized.

Do not implement changes before explicit approval.

Do not repeatedly ask for decisions that have already been confirmed.

Preserve existing user changes. Do not overwrite uncommitted work.

## 3. Authorization Requirements

Obtain explicit authorization before:

- Destructive production operations.
- Production data deletion or irreversible changes.
- Production security changes that may affect access.
- Production secret or credential changes.
- Production deployment.
- Sending real WhatsApp messages to customers.
- Introducing paid services or financial commitments.
- Migrating hosting from GitHub Pages to Vercel.

Do not claim an action succeeded without verification evidence.

---

# PART II — REPOSITORY SCOPE

## 4. Repository Identity

Repository:

`https://github.com/applestoree/app`

This repository contains the customer-facing e-commerce application.

The administrative frontend is maintained in a separate application.

### In scope

- Customer storefront.
- Product catalog integration.
- Product detail.
- Product search, filtering, and sorting.
- Cart.
- Guest checkout.
- Registered customer checkout.
- Customer authentication.
- Customer order access.
- Order creation and persistence.
- WhatsApp order confirmation.
- Payment-related customer workflow.
- Pickup-related customer workflow.
- Customer notifications.
- Customer-facing responsive UI.

### Out of scope

- Admin Dashboard frontend.
- Admin frontend routes.
- Admin login interface.
- Admin dashboard statistics.
- Admin product-management interface.
- Admin order-management interface.
- Admin payment-verification interface.
- Admin operational dashboard.
- Inventory management.
- Stock management.
- Marketplace functionality.
- Seller accounts.
- Multi-store architecture.
- Courier delivery.

Do not add administrative frontend functionality to this repository.

## 5. Separate Administrative Application

The administrative frontend is a separate application.

Firebase remains the shared operational backend.

Administrative order-status management is performed manually through Firebase Console according to the confirmed requirement.

The separate Admin application may independently provide operational interfaces, but its implementation is outside this repository's scope.

Do not create duplicate Admin functionality in `applestoree/app`.

---

# PART III — TECHNOLOGY AND ARCHITECTURE

## 6. Technology Baseline

| Component | Technology |
|---|---|
| Frontend | React |
| Build tool | Vite |
| Language | TypeScript |
| Routing | React Router |
| Authentication | Firebase Auth |
| Operational database | Cloud Firestore |
| Backend functions | Firebase Cloud Functions |
| Product catalog | Supabase Edge Function |
| Messaging | Meta WhatsApp Cloud API |
| Hosting | GitHub Pages |
| Currency | MYR |
| UI language | English |

This is the intended architecture baseline.

Always audit the actual repository before changing code. Do not assume that file structure, dependencies, or existing implementations are unchanged.

## 7. System Responsibilities

### 7.1 Supabase

Supabase remains the source of truth for product catalog information.

Responsibilities:

- Product identity.
- Product titles.
- Product descriptions.
- Product images.
- Additional product images.
- Product prices.
- Sale prices.
- Product attributes.
- Product variants.
- Catalog metadata.

Do not duplicate the full catalog into Firestore.

Do not create a separate inventory system in Supabase or Firebase.

### 7.2 Firebase

Firebase is responsible for application identity and operational data.

Responsibilities:

- Firebase Authentication.
- Customer-related application data where required.
- Order records.
- Order status.
- Payment records and references.
- Order event history where implemented.
- Backend processing.
- Secure customer order access.
- Scheduled operational tasks.

### 7.3 Meta WhatsApp Cloud API

Responsibilities:

- Customer order communication.
- Incoming message webhook.
- Order confirmation Flow.
- Accept and Reject processing.
- Order-related notifications.
- Customer support communication.

### 7.4 Hosting

GitHub Pages is the current frontend hosting target.

Vercel is a future option only after Production is formally declared and the user explicitly approves migration.

---

# PART IV — CONFIRMED BUSINESS REQUIREMENTS

## 8. Business Model

| Requirement | Confirmed decision |
|---|---|
| Application | E-commerce |
| Business model | Single-store |
| Primary users | Customers |
| Customer authentication | Email + Password |
| Guest checkout | Allowed |
| Registered checkout | Allowed |
| Payment | Manual |
| Fulfillment | Pickup |
| Currency | MYR |
| Language | English |
| Product catalog | Supabase |
| Operational backend | Firebase |
| Inventory policy | Unlimited Stock |
| Admin frontend | Separate application |
| Administrative status management | Manual through Firebase Console |
| Hosting | GitHub Pages until Production declaration |

Do not introduce:

- Marketplace.
- Multi-store.
- Seller accounts.
- Multi-tenant architecture.
- Courier delivery.
- Inventory management.
- Stock management.

## 9. Store Information

Confirmed pickup location:

The Exchange TRX  
L1.40, The Exchange TRX, Persiaran TRX, Tun Razak Exchange, 55188 Kuala Lumpur, Federal Territory of Kuala Lumpur, Malaysia.

Operating hours:

Every day, 10:00–22:00 MYT.

Do not invent additional locations, business hours, or special closure schedules.

---

# PART V — PRODUCT CATALOG

## 10. Product API

Existing Supabase product endpoint:

`https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products`

The endpoint is currently understood to be public and not to require a JWT. Revalidate the actual API contract before implementation.

Expected response structure:

```json
{
  "success": true,
  "data": []
}
```

Known catalog fields include:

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

Not every product necessarily contains every field.

Preserve existing field names and API contracts.

## 11. Catalog Requirements

The customer application must support:

- Product listing.
- Product search.
- Product filtering.
- Product sorting.
- Product details.
- Product images and galleries.
- Valid variant selection when supported by catalog data.
- MYR pricing.
- Sale prices where available.
- Loading states.
- Empty states.
- Error states.
- Missing-image handling.

Use actual Supabase catalog data.

Do not create fake production products.

Do not invent product attributes, variant relationships, or pricing.

## 12. Catalog Availability and Inventory Distinction

Catalog availability metadata is distinct from inventory management.

The application must not use catalog availability metadata as a physical stock quantity.

If catalog availability has existing business semantics, preserve the source contract and report any unresolved behavior rather than inventing a new interpretation.

Unlimited Stock means the application does not perform physical stock checks or reject an order because of stock quantity.

Catalog validation remains necessary for:

- Product identity.
- Product existence.
- Valid selected variant.
- Valid quantity format.
- Authoritative product price.

Catalog validation is not inventory validation.

---

# PART VI — INVENTORY POLICY

## 13. Unlimited Stock

**Confirmed requirement: Unlimited Stock.**

The application does not manage physical stock quantities.

There is no inventory system.

Explicit exclusions:

- No inventory collection.
- No inventory transaction collection.
- No stock quantity management.
- No stock deduction.
- No stock reservation.
- No stock validation.
- No stock availability calculation.
- No insufficient-stock handling.
- No product-to-inventory mapping.
- No inventory synchronization.
- No inventory-related Cloud Functions.
- No inventory-related Firestore rules.
- No inventory-related tests.

Do not create inventory documents or stock-related backend logic.

### Order acceptance

WhatsApp Flow Accept must not trigger inventory validation or stock deduction.

The order confirmation process is independent of physical inventory.

### Quantity validation

The application may validate that order quantity is a valid positive integer within technical input limits.

This is input validation only. It must never compare the requested quantity against a stock quantity.

---

# PART VII — CUSTOMER EXPERIENCE

## 14. Storefront

The customer-facing application must provide a premium, modern storefront.

Requirements:

- Responsive design.
- Mobile-first layout.
- Product listing.
- Search.
- Filters.
- Sorting.
- Product detail.
- Product image gallery.
- Variant selection where supported.
- MYR pricing.
- Sale pricing.
- Cart.
- Checkout.
- Order confirmation.
- Customer order access.
- Account pages.
- Clear loading, empty, and error states.

Use real catalog data in production paths.

## 15. Authentication

Use Firebase Authentication.

Required capabilities:

- Email registration.
- Email and password login.
- Logout.
- Password reset.
- Authentication state persistence.
- Protected customer account pages.

Guest checkout must remain available without login.

Do not force customers to register before checkout.

## 16. Guest and Registered Customers

Support two checkout paths:

### Guest

- Browse catalog.
- Add products to cart.
- Checkout without registration.
- Provide customer information.
- Create an order.
- Continue to WhatsApp.
- Access their order through a secure guest authorization mechanism.

### Registered customer

- Register or log in.
- Browse catalog.
- Add products to cart.
- Checkout.
- Access authorized order history.
- View order details.
- Receive order notifications.

Do not allow a guest to access orders belonging to another customer.

An order ID alone must not be treated as an authorization credential.

## 17. Cart

Required capabilities:

- Add products.
- Remove products.
- Change quantity.
- Select valid catalog variants.
- Calculate subtotal.
- Calculate total.
- Persist cart appropriately across navigation and reloads.

Do not implement stock validation or stock reservation.

Do not trust browser-calculated prices as authoritative.

---

# PART VIII — CHECKOUT AND ORDER CREATION

## 18. Checkout Requirements

Support:

- Guest checkout.
- Authenticated customer checkout.

Collect the information required for order processing.

Minimum recommended information:

- Customer name.
- Email.
- WhatsApp phone number.

Normalize phone numbers to E.164.

Do not require customers to select a pickup appointment time during checkout.

Pickup coordination is handled separately with the customer.

## 19. Secure Order Creation

When a customer places an order:

1. Validate checkout input.
2. Validate product identifiers.
3. Validate selected catalog variants.
4. Validate quantity format.
5. Retrieve authoritative catalog pricing.
6. Calculate totals on the backend.
7. Generate an order identifier.
8. Persist the order in Firestore.
9. Store immutable product snapshots.
10. Set initial order status to `pending`.
11. Return order ID and WhatsApp continuation URL.
12. Allow the customer to continue through WhatsApp.

The order must be persisted before opening WhatsApp.

If order creation fails, do not indicate checkout succeeded.

Implement idempotency protection to prevent duplicate orders from repeated submissions.

There must be no inventory validation or stock deduction.

## 20. Firestore Order Data Model

Recommended collection:

`orders`

Conceptual document:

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

This is a conceptual baseline, not a finalized database migration.

### Data integrity

- Use server timestamps.
- Calculate prices and totals on the backend.
- Preserve product snapshots.
- Preserve selected catalog variants.
- Validate customer-controlled input.
- Do not allow customers to modify protected order totals.
- Do not expose unrestricted order queries.
- Do not store WhatsApp credentials in Firestore.
- Do not introduce inventory fields or collections.

---

# PART IX — ORDER STATUS AND ADMINISTRATIVE OPERATIONS

## 21. Confirmed Order Statuses

Preserve the following status values:

```text
pending
confirmed
processing
ready_for_pickup
shipped
completed
cancelled
```

Do not rename or silently remove an existing status.

`shipped` remains for compatibility but is not part of the normal pickup workflow.

## 22. Customer Order Lifecycle

Normal confirmation:

```text
pending
   |
   | WhatsApp Flow Accept
   v
confirmed
   |
   v
processing
   |
   v
ready_for_pickup
   |
   +---- Customer collects ----> completed
   |
   +---- 24-hour timeout ------> cancelled
```

Rejection:

```text
pending
   |
   | WhatsApp Flow Reject
   v
cancelled
```

The valid status transitions must be enforced by trusted backend logic for automated operations.

## 23. Administrative Status Management

Confirmed requirement:

Administrative order-status management is performed manually through Firebase Console.

Do not implement an Admin Dashboard in this repository.

The administrative frontend is maintained separately.

Operational rules:

- Preserve the confirmed status values.
- Do not permit customer-side status manipulation.
- Record status changes where the data model supports it.
- Use server timestamps where possible.
- Document the intended manual status operation.
- Do not invent additional business transitions.

### Firebase Console security

Direct Firebase Console operations use administrative privileges and are not equivalent to client requests governed by Firestore Security Rules.

Therefore:

- Restrict Firebase project access to authorized operators.
- Use appropriate IAM permissions.
- Do not share privileged accounts.
- Record the operator and reason for important manual changes where operationally possible.
- Maintain appropriate audit logs.
- Verify order identity and current status before changing a document.
- Avoid editing unrelated order fields.

Do not assume Firestore Security Rules protect privileged Console edits.

## 24. Automated Status Changes

Automated status changes are distinct from manual administrative changes.

The following are system-driven:

- `pending` to `confirmed` through a valid WhatsApp Flow Accept.
- `pending` to `cancelled` through a valid WhatsApp Flow Reject.
- `ready_for_pickup` to `cancelled` through the 24-hour pickup timeout process.

The timeout must:

- Use server time.
- Be idempotent.
- Re-check the current order status.
- Cancel only eligible orders.
- Never cancel an order already marked `completed`.
- Record a cancellation reason such as `pickup_timeout`.
- Preserve payment records.

---

# PART X — PAYMENT

## 25. Confirmed Payment Methods

The application supports manual payment.

Confirmed methods:

1. Cash at pickup.
2. Bank Transfer.
3. DuitNow / QR.

No payment gateway is approved or required.

## 26. Payment Rules

### Cash at pickup

- Cash is collected at pickup.
- Payment is recorded after collection.
- Do not mark the payment as paid merely because the customer selected Cash.

### Bank Transfer

- Customer submits payment proof.
- Payment requires administrative verification.
- Uploading proof does not automatically mean payment is verified.

### DuitNow / QR

- Customer submits payment proof.
- Payment requires administrative verification.
- Uploading proof does not automatically mean payment is verified.

### General rules

- Payment state is separate from order status.
- Customers cannot verify their own payments.
- Preserve payment records if an order is cancelled.
- Do not automatically refund a paid order after cancellation.
- Do not collect or store card details.
- Do not invent bank account details or QR payment payloads.

## 27. Payment State

Suggested payment states for implementation validation:

```text
unpaid
proof_submitted
pending_verification
paid
rejected
refund_required
refunded
```

Validate exact transitions before implementation.

The detailed payment-proof storage location and verification workflow remain implementation GAPs.

Do not assume Firebase Storage or another storage service without validating and documenting the design.

The separate administrative application or an authorized operational procedure handles verification.

Do not implement an Admin Dashboard in this repository.

---

# PART XI — PICKUP

## 28. Pickup Requirements

Pickup is the only confirmed fulfillment method.

Do not implement courier delivery.

Location:

The Exchange TRX  
L1.40, The Exchange TRX, Persiaran TRX, Tun Razak Exchange, 55188 Kuala Lumpur, Federal Territory of Kuala Lumpur, Malaysia.

Operating hours:

Every day, 10:00–22:00 MYT.

## 29. Pickup Scheduling

- Customers do not select a pickup date or time during checkout.
- The business coordinates pickup with the customer.
- When an order becomes `ready_for_pickup`, the customer should receive a notification.
- The order page should display the current status.
- Do not invent appointment slots or special pickup instructions.

## 30. Pickup Timeout

Confirmed rule:

The pickup deadline is 24 hours from the server timestamp when the order becomes `ready_for_pickup`.

If the order is not completed within 24 hours:

- Backend automatically changes the order status to `cancelled`.
- Use cancellation reason `pickup_timeout`.
- Use server time.
- Implement an idempotent scheduled process.
- Re-check current order status before cancellation.
- Never cancel a completed order.
- Preserve payment history.
- Do not automatically refund a paid order.

The timeout process must not depend on the customer's browser being open.

---

# PART XII — WHATSAPP CLOUD API

## 31. WhatsApp Requirements

The configured business WhatsApp number in the earlier requirement is:

`+1 555-486-1783`

Verify that it is an active WhatsApp Business number before production use. Do not assume it is valid.

Required capabilities:

- Customer order initiation.
- Incoming message webhook.
- Order confirmation Flow.
- Accept and Reject processing.
- Order notifications.
- Customer support communication.

## 32. Customer Order Initiation

After successful order persistence, open WhatsApp with a prefilled message.

Example:

```text
Hello, I would like to confirm my order.

Order ID: {ORDER_ID}
```

Use a correctly URL-encoded `wa.me` link.

Opening WhatsApp does not automatically send the message.

The customer must press Send.

Explain this clearly in the customer interface.

## 33. Incoming Webhook

When a customer sends an order ID:

1. Receive the webhook event.
2. Validate Meta signature.
3. Parse the incoming message.
4. Identify the sender's WhatsApp ID.
5. Extract the order ID.
6. Find the corresponding order.
7. Verify the sender against the stored customer phone number.
8. Verify that the order is eligible for confirmation.
9. Prevent duplicate processing.
10. Send the order confirmation Flow.

An order ID alone is not proof of order ownership.

## 34. WhatsApp Flow

The Flow must display relevant order information:

- Order ID.
- Order summary.
- Product titles.
- Selected variants when applicable.
- Quantities.
- Unit prices.
- Line totals.
- Subtotal.
- Total.
- Currency.
- Pickup information where available.
- Product images where supported.

The Flow must support:

- `Accept`
- `Reject`

On valid completion:

| Customer choice | Order status |
|---|---|
| Accept | `confirmed` |
| Reject | `cancelled` |

The backend must validate the response against the original order and customer.

Accept must not trigger inventory validation or stock deduction.

### Flow constraints

- Use currently supported official WhatsApp Flow components.
- Verify supported image rendering.
- Verify the selected Flow JSON version.
- Separate message webhook processing from Flow data exchange.
- Follow Meta encryption and signature requirements.
- Bind Flow session data to the correct order and customer.
- Validate completion data.
- Use unguessable Flow tokens.

Do not assume arbitrary HTML, CSS, or remote components are supported.

If a requested layout is unsupported, document the limitation and propose a compatible alternative.

## 35. Webhook Security

Implement and verify:

- GET subscription verification.
- POST event handling.
- Meta signature verification.
- Idempotent event processing.
- Incoming message parsing.
- Interactive response parsing.
- Flow completion handling.
- Message status tracking.
- Safe logging.
- Error handling.

Reject unverified webhook requests.

## 36. WhatsApp Secrets

Expected backend secrets, subject to actual implementation requirements:

```text
WHATSAPP_ACCESS_TOKEN
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_WEBHOOK_VERIFY_TOKEN
WHATSAPP_APP_SECRET
WHATSAPP_BUSINESS_ACCOUNT_ID
WHATSAPP_API_VERSION
WHATSAPP_FLOW_ID
```

Keep secrets on trusted backend environments.

Never expose WhatsApp credentials through:

- Vite environment variables.
- Browser JavaScript.
- Public API responses.
- Git commits.
- Client logs.

Use Firebase Functions secret management where appropriate.

---

# PART XIII — FIREBASE BACKEND AND SECURITY

## 37. Cloud Functions

Audit and extend the existing Firebase Cloud Functions architecture.

Expected responsibilities:

- Secure order creation.
- Catalog price retrieval and validation.
- Checkout validation.
- Order ID generation.
- WhatsApp message sending.
- WhatsApp webhook processing.
- Signature verification.
- Flow data exchange.
- Accept/Reject processing.
- Order status updates.
- Order notifications.
- Pickup timeout automation.

Do not create duplicate functions with overlapping responsibilities.

There must be no inventory or stock-related Cloud Functions.

## 38. Firestore Security

Audit existing rules before making changes.

Rules must ensure:

- Customers access only authorized account data.
- Guest order access uses secure authorization.
- Customers cannot modify order totals.
- Customers cannot modify protected order status.
- Customers cannot read other customers' orders.
- Sensitive WhatsApp information is not publicly readable.
- Administrative access is appropriately restricted.
- Guest checkout does not become unrestricted Firestore write access.

Use trusted backend order creation.

Use Firebase Admin SDK only in trusted backend environments.

Do not assume Firestore Rules apply to Firebase Console or privileged Admin SDK operations.

## 39. Additional Security

- Validate all input.
- Enforce authentication for account-owned operations.
- Support secure guest checkout.
- Use Firebase App Check where appropriate.
- Apply rate limiting and abuse protection.
- Restrict order reads and writes.
- Keep administrative privileges in trusted environments.
- Never trust client-submitted prices or totals.
- Prevent unauthorized order status changes.
- Avoid exposing internal error details.
- Do not expose secrets.
- Keep logs free of unnecessary personal data.

---

# PART XIV — CUSTOMER UI AND UX

## 40. Design Direction

Use a premium, modern storefront inspired by the visual quality of Apple Store.

Do not copy proprietary Apple website assets or claim the application is an official Apple Store.

Requirements:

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

Shopping usability takes priority over decorative effects.

Language: English.

Currency: MYR.

Do not use fake product data in production UI.

## 41. Single Customer Application Shell

Use exactly one shared application layout for all customer-facing routes.

Required structure:

```text
RootApp
└── AppLayout
    ├── Header
    ├── MainContent
    └── BottomRegion
        ├── BottomNav
        OR
        └── BottomAction
```

Layout requirements:

- Root is a flex column.
- Root width is 100%.
- Root maximum width is 500px.
- Root height is 100%.
- Root is centered horizontally.
- Header appears naturally at the top.
- MainContent uses remaining available height with `flex: 1`.
- MainContent is the scrollable region.
- BottomNav or BottomAction appears naturally at the bottom.
- Do not use fixed, absolute, or sticky positioning for Header, MainContent, BottomNav, or BottomAction.
- Do not create competing root shells.
- Route changes must preserve the shared shell.
- BottomNav is the shared primary navigation component.
- BottomAction is exclusively the page's primary CTA.
- BottomAction is optional.
- Do not show both BottomNav and BottomAction simultaneously unless a documented page requirement explicitly requires it.
- Do not render a placeholder or disabled BottomAction merely to fill space.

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

Adapt only when necessary for browser viewport behavior while preserving the natural-flow structure.

Safe-area padding may use `env(safe-area-inset-*)`. It must not turn the shared header or bottom region into fixed or absolute elements.

This shared shell applies to customer routes only. The separate Admin application has its own frontend scope.

## 42. Mobile Interaction Components

Build or adopt reusable accessible interaction components.

### Bottom Sheet

Use for:

- Product size and color selection.
- Product variants.
- Catalog filters.
- Sorting options.
- Payment method selection.
- Payment proof actions.
- Pickup information.
- Order actions.
- Confirmation prompts where appropriate.

Behavior:

- Slides up with restrained motion.
- Rounded upper corners.
- Clear visual hierarchy.
- Explicit close control.
- Backdrop dismissal.
- Accessible swipe-to-dismiss where implemented.
- Prevent background interaction while modal.
- Scrollable content when required.
- Respect safe areas and virtual keyboard.
- Restore focus to invoking control.
- Support Escape.
- Use accessible dialog semantics.
- Preserve current selection when opening and closing.

BottomSheet may use an overlay or dialog layer. This does not authorize fixed or absolute positioning for the shared application shell.

### Action Sheet

Use for short contextual actions, such as:

- Edit.
- Remove.
- Cancel.
- Logout.
- Order actions.

Destructive actions must be visually distinct and require clear confirmation when irreversible.

### Picker and Select

Use native-feeling controls for:

- Quantity.
- Size.
- Color.
- Date/time when required by a future approved requirement.

Use a BottomSheet-backed picker when it improves mobile usability.

### Interactive Controls

Provide reusable patterns for:

- Search field.
- Filter chips.
- Segmented controls.
- Toggle/switch.
- Stepper and quantity selector.
- Expandable sections.
- Accessible swipe actions.
- Toast or inline feedback.
- Loading and skeleton states.
- Empty and error states.

All controls must expose appropriate selected, disabled, loading, pressed, and error states.

## 43. Touch, Accessibility, and Motion

- Target touch areas should be at least 44 × 44 CSS pixels where practical.
- Maintain sufficient contrast and readable typography.
- Provide visible keyboard focus states.
- Give icon-only controls accessible labels.
- Do not rely on color alone.
- Respect `prefers-reduced-motion`.
- Keep animations short and purposeful.
- Avoid gesture-only actions.
- Ensure sheets and dialogs work with keyboard, screen readers, and touch.
- Avoid horizontal overflow at narrow mobile widths.
- Verify behavior with the virtual keyboard open.

## 44. Customer Routes

The shared AppLayout must support:

- Store / Home.
- Product Listing.
- Product Detail.
- Search.
- Cart.
- Checkout.
- Order Confirmation.
- Order History.
- Account.

Page-specific content belongs inside MainContent.

The page's single primary CTA belongs in BottomAction when one exists. Otherwise omit BottomAction.

Shared primary navigation belongs in BottomNav.

Do not duplicate root containers, headers, scroll containers, or bottom navigation implementations across routes.

## 45. UX/UI Acceptance Criteria

- Exactly one shared customer AppLayout.
- Root flex column, width 100%, max-width 500px, height 100%.
- Header naturally positioned at top.
- MainContent fills remaining space and scrolls independently.
- BottomNav or BottomAction naturally positioned at bottom.
- BottomAction contains only the primary CTA.
- BottomAction omitted when no primary CTA exists.
- Shared shell elements do not use fixed, absolute, or sticky positioning.
- No competing nested viewport scroll regions.
- BottomSheet works on small screens and with keyboard open.
- Selection controls reflect current values.
- Interactive controls have accessible labels.
- Touch targets are appropriate.
- Responsive behavior is verified on mobile and desktop.

---

# PART XV — HOSTING AND DEPLOYMENT

## 46. Current Hosting Policy

**Current hosting: GitHub Pages.**

GitHub Pages remains the deployment target until the application is formally declared Production.

Vercel is a future hosting option only.

### GitHub Pages requirements

- Preserve the existing GitHub Pages workflow.
- Audit the Vite base path.
- Verify asset paths.
- Verify SPA routing behavior.
- Verify build output.
- Verify deployment workflow.
- Verify frontend environment configuration.
- Verify Firebase connectivity.
- Verify Supabase catalog API connectivity.
- Verify deep links and refresh behavior.

Do not disable the current deployment before a replacement is authorized and verified.

## 47. Vercel Migration

Vercel migration may proceed only after:

1. Production has been formally declared.
2. The user explicitly approves the migration.

Until then:

- Do not configure Vercel as the production host.
- Do not remove GitHub Pages workflow.
- Do not change the production Vite base path for Vercel.
- Do not assume a Vercel project exists.

If migration is approved later, prepare a separate migration plan and validate all deployment settings.

## 48. Environment Variables

Keep public frontend configuration separate from backend secrets.

Potential frontend variables:

```text
VITE_PRODUCTS_API_URL
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Document required variables in `.env.example` using placeholders only.

Never commit actual secrets.

Never expose Meta WhatsApp credentials in frontend variables.

---

# PART XVI — GAP REGISTER

## 49. Known GAP Register

Revalidate each item against the current repository before implementation.

| ID | GAP | Priority | Required outcome |
|---|---|---|---|
| GAP-001 | Customer authentication incomplete | High | Firebase Auth experience |
| GAP-002 | Cart incomplete | High | Functional cart |
| GAP-003 | Checkout incomplete | Critical | Guest and authenticated checkout |
| GAP-004 | Secure order creation incomplete | Critical | Backend-authoritative order creation |
| GAP-005 | Firestore order data model incomplete | Critical | Secure order structure |
| GAP-006 | Firestore access rules need validation | Critical | Secure customer and guest access |
| GAP-007 | Product detail experience incomplete | High | Product detail and gallery |
| GAP-008 | Product variant behavior needs validation | High | Compatible catalog variant handling |
| GAP-009 | Search/filter/sort incomplete | High | Catalog discovery |
| GAP-010 | WhatsApp sending function incomplete | Critical | Cloud API integration |
| GAP-011 | Webhook event processing incomplete | Critical | Secure event handling |
| GAP-012 | WhatsApp Flow integration incomplete | Critical | Dynamic order confirmation |
| GAP-013 | Flow image rendering unverified | High | Verify supported components |
| GAP-014 | Accept/Reject processing incomplete | Critical | Idempotent order status updates |
| GAP-015 | Sender/order matching incomplete | Critical | Verify customer ownership |
| GAP-016 | Payment proof storage and verification workflow incomplete | High | Define secure storage and operational verification |
| GAP-017 | Pickup workflow incomplete | High | Pickup status, deadline and notifications |
| GAP-018 | Pickup timeout automation incomplete | High | Idempotent 24-hour cancellation |
| GAP-019 | Paid order cancellation follow-up incomplete | High | Preserve payment history and manual refund follow-up |
| GAP-020 | Customer order tracking needs validation | Medium | Secure guest and registered order access |
| GAP-021 | Automated test coverage incomplete | High | Unit, integration and E2E tests |
| GAP-022 | GitHub Pages deployment requires verification | High | Reliable deployment |
| GAP-023 | Production configuration unverified | Critical | Secure configuration |
| GAP-024 | Error logging and monitoring incomplete | Medium | Operational observability |
| GAP-025 | Documentation incomplete | Medium | Maintainable technical documentation |
| GAP-026 | Manual Firebase Console operational audit procedure incomplete | Medium | Restricted access and documented manual status operations |
| GAP-027 | Customer mobile UX/UI implementation incomplete | High | Shared layout and interaction system |

Do not mark a GAP as resolved merely because a file or function exists. Verify its behavior.

### Explicitly excluded GAPs

The following are excluded because Unlimited Stock is confirmed:

- Inventory model.
- Product-to-inventory mapping.
- Initial stock configuration.
- Atomic stock deduction.
- Insufficient-stock handling.
- Inventory synchronization.
- Inventory transaction history.
- Stock reservation.
- Stock validation.
- Inventory-related Cloud Functions.
- Inventory-related tests.

Do not reintroduce these items into the implementation plan.

### Out-of-scope items

- Admin Dashboard frontend.
- Admin frontend routes.
- Admin login UI.
- Admin order-management UI.
- Admin payment-verification UI.
- Admin product-management UI.
- Inventory management.
- Stock management.
- Courier delivery.
- Marketplace functionality.

---

# PART XVII — IMPLEMENTATION PLAN

## 50. Execution Phases

### Phase 0 — Repository Audit

Tasks:

- Read repository files.
- Inspect current branch and working tree.
- Inspect dependencies.
- Inspect Supabase product API contract.
- Inspect Firebase configuration.
- Inspect Firestore rules and indexes.
- Inspect Cloud Functions.
- Inspect GitHub Pages workflow.
- Inspect current tests.
- Inspect existing documentation.
- Identify uncommitted changes.

Deliver:

- Repository map.
- Existing behavior report.
- Confirmed requirement mapping.
- Updated GAP register.
- Risk register.

Do not overwrite user changes.

### Phase 1 — Architecture and Data Design

Tasks:

- Define customer and guest identity handling.
- Define secure order creation.
- Define product snapshots.
- Define order lifecycle.
- Define payment records.
- Define WhatsApp order correlation.
- Define webhook and Flow responsibilities.
- Define Firestore rules and indexes.
- Define environment variables.
- Define manual Firebase Console operating procedure.

Deliver:

- Technical architecture.
- Firestore data model.
- API contracts.
- Security model.
- Operational procedure.

Do not add inventory architecture.

### Phase 2 — Customer Frontend Foundation

Tasks:

- Establish shared customer AppLayout.
- Implement premium responsive storefront.
- Implement catalog search/filter/sort.
- Implement product details.
- Implement compatible variant selection.
- Implement cart.
- Implement reusable BottomNav and BottomAction.
- Implement mobile interaction components.

Acceptance:

- No fake production products.
- No broken routes.
- No incorrect image paths.
- No console-breaking errors.
- Responsive UI verified.

### Phase 3 — Authentication

Tasks:

- Registration.
- Login.
- Logout.
- Password reset.
- Authentication state.
- Protected customer routes.
- Guest checkout compatibility.

Acceptance:

- Guests can shop and checkout.
- Registered customers can log in and checkout.
- Account data is not exposed to other customers.

### Phase 4 — Order and Checkout Backend

Tasks:

- Implement secure order creation.
- Validate product identity.
- Validate catalog variants.
- Validate quantity format.
- Validate product prices.
- Calculate totals on backend.
- Generate order IDs.
- Store immutable order snapshots.
- Implement idempotency.
- Implement secure guest order access.
- Add required Firestore indexes and rules.

Acceptance:

- A successful checkout creates exactly one valid order.
- Failed order creation does not initiate WhatsApp.
- Browser-submitted totals cannot override backend calculations.
- Customers cannot update protected order fields.
- No stock validation or deduction occurs.

### Phase 5 — WhatsApp Integration

Tasks:

- Complete message sending.
- Complete webhook verification.
- Verify incoming webhook signatures.
- Parse incoming messages.
- Match sender to order.
- Implement duplicate-event protection.
- Implement Flow sending.
- Implement Flow data exchange.
- Implement Flow completion processing.
- Update order status for Accept/Reject.
- Record message IDs and delivery state.

Acceptance:

- No WhatsApp secret is exposed to frontend.
- Invalid webhook signatures are rejected.
- Unknown orders are not confirmed.
- A customer cannot confirm another customer's order.
- Repeated webhook events do not duplicate state changes.
- Accept results in `confirmed`.
- Reject results in `cancelled`.
- No inventory processing occurs.

### Phase 6 — Payment and Pickup Workflow

Tasks:

- Define payment proof storage design.
- Implement payment record handling.
- Support payment proof references.
- Preserve payment status separately from order status.
- Document the authorized payment verification process.
- Implement pickup readiness handling.
- Implement 24-hour timeout.
- Implement cancellation reason.
- Preserve payment history.
- Implement required customer notifications.

Do not implement an Admin Dashboard in this repository.

### Phase 7 — Customer Order Access and Notifications

Tasks:

- Customer order history.
- Secure guest order access.
- Order detail view.
- Order status display.
- Order notifications.
- WhatsApp support entry point.

Acceptance:

- Customer can access only authorized orders.
- Guest access uses secure authorization.
- Customer cannot query all orders.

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

### Phase 9 — GitHub Pages Verification

Tasks:

- Verify build settings.
- Verify Vite base path.
- Verify asset paths.
- Verify SPA routing.
- Verify GitHub Actions.
- Verify frontend environment configuration.
- Verify Firebase connectivity.
- Verify Supabase product API connectivity.
- Verify deployed customer experience.

Do not migrate to Vercel without explicit approval after Production declaration.

### Phase 10 — Production Readiness

Verify:

- Frontend build.
- Firebase configuration.
- Firestore rules.
- Backend deployment.
- WhatsApp credentials.
- Webhook subscription.
- Flow publication.
- Order creation.
- WhatsApp confirmation.
- Order status update.
- Payment workflow.
- Pickup timeout.
- Error logging.
- Recovery and rollback procedure.

Do not send real customer messages or perform risky production operations without authorization.

---

# PART XVIII — TESTING AND ACCEPTANCE

## 51. Catalog Tests

- API success.
- API failure.
- Empty catalog.
- Missing image.
- Invalid price.
- Search.
- Filter.
- Sort.
- Variant selection.
- Catalog response compatibility.

No inventory quantity tests are required.

Catalog availability semantics must be tested separately if they affect storefront presentation.

## 52. Authentication Tests

- Registration.
- Login.
- Invalid password.
- Password reset.
- Logout.
- Guest checkout without login.
- Authentication state persistence.

## 53. Cart Tests

- Add item.
- Remove item.
- Change quantity.
- Change variant.
- Invalid quantity format.
- Price changes before checkout.
- Product data changes before checkout.

Do not create stock-related tests.

## 54. Checkout Tests

- Valid guest checkout.
- Valid authenticated checkout.
- Invalid phone.
- Invalid email.
- Empty cart.
- Invalid quantity.
- Price tampering.
- Duplicate submission.
- Backend failure.
- WhatsApp continuation after successful persistence.

## 55. Order Tests

- Initial status is `pending`.
- Accept changes status to `confirmed`.
- Reject changes status to `cancelled`.
- Normal pickup transitions through `processing` and `ready_for_pickup`.
- Completion before deadline changes status to `completed`.
- Eligible order is cancelled after 24 hours.
- Completed order is never cancelled by timeout.
- Paid order cancellation preserves payment history.
- Duplicate webhook processing is idempotent.
- Unauthorized order access is rejected.
- Invalid order transition is rejected by the appropriate trusted process.

## 56. Payment Tests

- Cash recorded when collected.
- Bank Transfer proof handling.
- DuitNow / QR proof handling.
- Customer cannot verify their own payment.
- Payment state remains separate from order status.
- Pickup timeout does not automatically refund a paid order.
- Proof storage authorization is verified.

## 57. Pickup Tests

- Correct pickup address and operating hours.
- No mandatory appointment selection during checkout.
- Order becomes ready for pickup.
- Customer notification is triggered.
- Deadline uses server time.
- Timeout cancels only eligible orders.
- Completed orders remain completed.
- Payment history is preserved after timeout cancellation.

## 58. WhatsApp Tests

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

## 59. Security Tests

- Guest cannot query all orders.
- Customer cannot access another customer's order.
- Customer cannot change totals.
- Customer cannot change protected order status.
- No WhatsApp secret in frontend bundles.
- No secrets in Git history.
- No unrestricted administrative access.
- Firebase Console access is appropriately restricted.
- Payment proof cannot be accessed by unauthorized customers.

## 60. UI/UX Tests

- Shared customer AppLayout is used.
- Mobile layout maximum width is correct.
- MainContent scrolls independently.
- BottomNav and BottomAction are not simultaneously displayed unless explicitly required.
- BottomAction contains only the primary CTA.
- BottomSheet works on small screens.
- Virtual keyboard does not break the layout.
- Controls are accessible.
- Reduced-motion preference is respected.
- No horizontal overflow.
- Mobile and desktop responsive behavior is verified.

## 61. Deployment Tests

- GitHub Pages build succeeds.
- Deep links work.
- Assets load.
- Firebase Auth works.
- Supabase product API works.
- Backend endpoints are reachable.
- Production configuration is correct when authorized.

---

# PART XIX — DEFINITION OF DONE

## 62. Feature Completion

A feature is complete only when:

- Implementation exists.
- Expected behavior is tested.
- Error cases are handled.
- Authorization is verified.
- No mock behavior remains in production paths.
- Documentation is updated.

## 63. Production Readiness Criteria

The application is production-ready only when:

1. Customer storefront works.
2. Supabase catalog integration works.
3. Product search, filtering, sorting, and details work.
4. Product variants work according to actual catalog data.
5. Cart works.
6. Guest checkout works.
7. Registered customer checkout works.
8. Orders are securely persisted in Firestore.
9. Backend validates prices and totals.
10. WhatsApp order initiation works.
11. Incoming webhook verification works.
12. Order/customer matching works.
13. WhatsApp Flow works.
14. Accept and Reject update the correct order.
15. No inventory processing is present.
16. Payment workflow is handled correctly.
17. Pickup lifecycle and timeout work.
18. Firestore security rules are tested.
19. Customer order access is secure.
20. Mobile UX/UI acceptance criteria pass.
21. GitHub Pages deployment is verified.
22. Environment variables are documented.
23. No secrets are exposed.
24. Known limitations are documented.

Do not claim production readiness based only on a successful build.

---

# PART XX — ENGINEERING RULES

## 64. Source of Truth

Use this priority:

1. Explicit user-confirmed requirements in this document.
2. Existing repository implementation and data contracts.
3. Official Firebase documentation.
4. Official Meta WhatsApp Business Platform documentation.
5. Official Supabase documentation.
6. Official GitHub Pages documentation.
7. Other reliable technical references.

Do not replace source-of-truth validation with assumptions.

## 65. Scope Protection

Confirmed scope:

- Single-store e-commerce.
- MYR currency.
- English UI.
- Guest and registered checkout.
- Manual payment.
- Pickup fulfillment.
- Unlimited Stock.
- Supabase product catalog.
- Firebase customer and order backend.
- Meta WhatsApp Cloud API.
- Customer-facing frontend only.
- Separate administrative frontend.
- Manual administrative status management through Firebase Console.
- GitHub Pages hosting until Production declaration.
- Vercel only after explicit approval.

Do not add unrelated business features.

Do not reintroduce inventory or stock management.

Do not add an Admin Dashboard to this repository.

## 66. Engineering Standards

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

Preserve existing code where correct.

Do not rename existing fields, endpoints, collections, functions, or status values without an approved reason.

## 67. Git Workflow

- Audit before editing.
- Preserve user changes.
- Keep changes focused.
- Use descriptive commit messages.
- Run relevant tests before committing.
- Do not force-push.
- Do not delete branches or tags without authorization.
- Use pull requests when appropriate.
- Report changed files and verification evidence.

## 68. Final Handover

At completion, provide:

1. Executive summary.
2. Implemented features.
3. Updated architecture.
4. Firestore collections and rules.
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
- Not configured.
- Blocked.

Never claim production readiness without verifying the complete customer order lifecycle.

---

# PART XXI — FIRST EXECUTION INSTRUCTION

## 69. Start Here

Begin with Phase 0.

Read and audit the complete repository before modifying files.

Produce:

1. Repository audit.
2. Current architecture.
3. Confirmed requirement mapping.
4. Updated GAP register.
5. Security and production risk assessment.
6. Implementation task breakdown.
7. Remaining unresolved decisions.

Do not begin implementation until explicitly approved.

Do not reintroduce inventory management.

Do not implement an Admin Dashboard in this repository.

Do not migrate hosting to Vercel without explicit approval after Production declaration.

**Mission:** Complete `applestoree/app` as a secure, tested, maintainable, premium single-store customer e-commerce application using React, Vite, TypeScript, Firebase, Supabase product data, and Meta WhatsApp Cloud API, with Unlimited Stock and no inventory management.
