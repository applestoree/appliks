# Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **Identity Isolation**: Every `UserProfile` (`/users/{userId}`), `CartItem` (`/users/{userId}/cart/{itemId}`), `Order` (`/orders/{orderId}`), and `OrderItem` (`/orders/{orderId}/items/{itemId}`) belongs strictly to an authenticated, email-verified user (`request.auth.uid == userId` or `customerUid == request.auth.uid`).
2. **Master Gate Parent Integrity**:
   - A `CartItem` cannot be created unless the parent `/users/{userId}` document exists.
   - An `OrderItem` cannot be created unless its parent `/orders/{orderId}` document exists (`existsAfter`) in the same atomic batch and shares `customerUid == request.auth.uid`.
3. **Immutable Fields & Temporal Integrity**:
   - `createdAt` must equal `request.time` on creation and cannot change on update.
   - `updatedAt` must equal `request.time` on create and update.
   - `uid`, `orderId`, `customerUid`, `subtotal`, `total`, `currency`, `paymentStatus`, and `fulfillmentMethod` are immutable after creation by client SDKs.
4. **Initial & Terminal State Locking**:
   - Client-created orders must start in `orderStatus == 'pending'`, `paymentStatus == 'unpaid'`, `fulfillmentMethod == 'pickup'`, and `whatsappConfirmationStatus == 'awaiting_customer'`.
   - Customers may only transition their own `pending` order to `cancelled` (updating only `orderStatus` and `updatedAt`). Terminal states (`completed`, `cancelled`) reject all client updates.
5. **Bounded Payloads & Path Hardening**:
   - All path variables (`userId`, `itemId`, `orderId`) must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
   - Every string field has an explicit `.size()` bound.
   - `OrderItem`s live in a subcollection instead of an unbounded array.

## 2. The "Dirty Dozen" Payloads

1. **Identity Spoofing on Profile Create**: Creating `/users/victim_uid` with `uid: "victim_uid"` while authenticated as `attacker_uid`.
2. **Unverified Email Write**: Creating `/users/attacker_uid` or `/orders/ord_1` with `request.auth.token.email_verified == false`.
3. **Shadow Field Injection on Profile**: Creating `/users/attacker_uid` with an extra ghost field `{ isAdmin: true }`.
4. **Orphaned Cart Item Create**: Creating `/users/attacker_uid/cart/item_1` when `/users/attacker_uid` does not exist.
5. **Negative Price / Currency Tampering in Cart**: Creating `/users/attacker_uid/cart/item_1` with `unitPrice: -10` or `currency: "USD"`.
6. **Privilege Escalation on Order Create**: Creating `/orders/ord_1` with `orderStatus: "completed"` or `paymentStatus: "paid"`.
7. **Forged Order Owner**: Creating `/orders/ord_1` with `customerUid: "victim_uid"` while signed in as `attacker_uid`.
8. **Client Total Tampering on Order Update**: Updating `/orders/ord_1` to change `total: 0` or `paymentStatus: "paid"`.
9. **Terminal State Resurrection**: Updating an order whose `orderStatus` is `"cancelled"` or `"completed"` back to `"pending"`.
10. **Orphaned Order Item Create**: Creating `/orders/nonexistent_order/items/item_1` outside an atomic order batch.
11. **ID Poisoning**: Creating `/orders/` with a 1500-character document ID or invalid characters (`../etc`).
12. **Blanket List Scraping**: Running `list` on `/orders` without filtering `where("customerUid", "==", uid)` or running `list` on `/users`.
