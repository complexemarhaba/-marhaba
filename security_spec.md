# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Verified Customer Authentication Required**: Unauthenticated and unverified (`email_verified == false`) users cannot read, list, or write any Firestore collection (including `meals`, `categories`, `orders`, `settings`, `admins`, `users`, and `notifications`).
2. **Strict Owner-Only PII Isolation**: User documents (`/users/{userId}`) containing `email`, `phone`, and `address` can only be read, created, or updated by the verified document owner (`isVerifiedUser() && isOwner(userId)`). Listing `/users` is completely disabled (`allow list: if false`).
3. **Catalog Protection**: Only verified restaurant admins can create, update prices/fields, or delete documents in `/meals/{mealId}` and `/categories/{categoryId}`. Verified customers can only read meals and categories.
4. **Order Ownership & Atomicity**: Verified customers can only create orders with `customerId == request.auth.uid`, initial `status == 'pending'`, exact catalog price/delivery fee math, and must atomically write the corresponding admin notification (`/notifications/{orderId}`) in the same batch (`existsAfter` / `getAfter`).
5. **Terminal State Locking**: Once an order reaches `delivered` or `cancelled`, customers cannot mutate the order. Customers can only cancel their own `pending` orders.
6. **Notification Integrity**: Customers cannot read, list, mark as read, or delete `/notifications`. Only verified admins can read/update/delete notifications.
7. **Temporal & ID Integrity**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), `createdAt == request.time` on create and immutable thereafter, and `updatedAt == request.time` on every write.
8. **Working Hours & WhatsApp Settings Integrity**: Only `/settings/hours` is readable and strictly to verified users (`allow get: if isVerifiedUser() && ...`; `allow list: if false`). Only verified admins can create or update `/settings/hours`, with strict `HH:MM` time validation for all 7 days, bounded optional `note` (`<= 150` chars), and strict phone format (`^(\+?[0-9]{7,15})?$`, `<= 20` chars) for optional `whatsappPhone`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated & Unverified Meal Read**: Anonymous or unverified user attempts `get /meals/meal_1` -> `PERMISSION_DENIED`.
2. **Customer Meal Price Tampering**: Non-admin authenticated customer attempts `update /meals/meal_1` with `{ price: 0.01 }` -> `PERMISSION_DENIED`.
3. **Customer Meal Deletion**: Non-admin customer attempts `delete /meals/meal_1` -> `PERMISSION_DENIED`.
4. **Unverified Admin Email Spoof**: User with `email: "medhw2376@gmail.com"` and `email_verified: false` attempts `create /meals/hack` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on User Profile**: Customer creates `/users/{uid}` with extra field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Cross-User PII Read & User Listing**: Customer A or any user attempts `get /users/{customerB_uid}` or `list /users` -> `PERMISSION_DENIED`.
7. **Order Identity Spoofing**: Customer A creates `/orders/ord_1` with `customerId: "customerB_uid"` -> `PERMISSION_DENIED`.
8. **Order State Shortcutting on Create**: Customer creates `/orders/ord_1` with `status: "delivered"` -> `PERMISSION_DENIED`.
9. **Orphaned Order Without Notification**: Customer creates `/orders/ord_1` without creating `/notifications/ord_1` in the same batch -> `PERMISSION_DENIED` (`existsAfter` check fails).
10. **Customer Self-Approving Electronic Payment After Creation**: Customer updates `/orders/ord_1` to change `paymentStatus: "paid_electronic"` or `total: 1` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(['status', 'updatedAt'])`).
11. **Customer Reading Admin Notifications**: Non-admin customer attempts `list /notifications` -> `PERMISSION_DENIED`.
12. **Resource Exhaustion / ID Poisoning**: Attacker attempts `create /orders/<2000-char-id>` or `items` list with 100 items or `price: -50` -> `PERMISSION_DENIED`.
13. **Customer Working Hours & WhatsApp Tampering**: Non-admin customer attempts `update /settings/hours` with `{ isTemporarilyClosed: true }` or `{ whatsappPhone: "+221770000000" }` -> `PERMISSION_DENIED`.
14. **Order Total & Catalog Price Tampering**: Customer attempts `create /orders/ord_1` with `total: 1` (mismatching `subtotal + deliveryFee`) or `items[0].price: 1` (mismatching `/meals/{mealId}`) -> `PERMISSION_DENIED`.
15. **Unauthenticated / Unverified Working Hours & Database Probe**: Anonymous or unverified user attempts `get /settings/hours`, `list /categories`, or `list /orders` -> `PERMISSION_DENIED`.
16. **Invalid WhatsApp Phone Format Injection**: Attempt to write `{ whatsappPhone: "javascript:alert(1)" }` on `/settings/hours` -> `PERMISSION_DENIED`.
