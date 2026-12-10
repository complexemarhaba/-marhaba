# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Order Price & Total Integrity | `firestore.rules` | 138 | Order creation checked numeric ranges for `subtotal`, `deliveryFee`, and `total` without verifying that `total` equaled `subtotal + deliveryFee`, that delivery fees matched `orderType`, or that item prices matched `/meals`. | High | Fixed | Enforced exact `deliveryFee` (`0` pickup / `1500` delivery), `total == subtotal + deliveryFee`, live `/meals` price/availability lookup on `items[0]`, and `getAfter` total matching on admin notifications; synced live catalog prices in `src/App.tsx`. |
| Dynamic Image Source Validation | `src/components/MealArtwork.tsx` | 106 | Dynamic `imageKey` values were passed directly into `<img src>` without an explicit protocol/format allowlist. | Medium | Fixed | Added `isSafeImageSrc()` allowlisting local `/assets/`, `/src/assets/`, `http(s)://`, and raster `data:image/*;base64` sources, and sanitized saved URLs in `src/components/AdminDashboard.tsx`. |
| Unbounded Collection Listeners | `src/App.tsx` | 315 | Firestore real-time queries for `meals`, `categories`, `orders`, and `notifications` did not specify an upper `limit(...)`. | Low | Fixed | Added `limit(200)` / `limit(100)` bounds on real-time queries to protect database read quotas. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Full Database Verified-Only Gate | `firestore.rules` | Enforces a catch-all deny rule and requires `request.auth != null && request.auth.token.email_verified == true` for every collection read and write (`meals`, `categories`, `orders`, `settings/hours`, `admins`, `users`, `notifications`), blocking unauthenticated and unverified access completely. |
| Strict Owner-Only Customer PII Isolation | `firestore.rules` | Restricts `/users/{userId}` reads, creates, and updates strictly to the verified account owner (`isVerifiedUser() && isOwner(userId)`) and disables collection listing (`allow list: if false`) so customer profiles cannot be enumerated or read across accounts. |
| Atomic Order & Notification Writes | `firestore.rules` | Requires creating `/orders/{orderId}` and `/notifications/{orderId}` atomically in the same batch (`existsAfter` / `getAfter`) with matching totals. |
| Email Verification Before Listeners & Writes | `src/App.tsx` | Holds off attaching Firestore listeners, hides live catalog until `emailVerified` is confirmed, and blocks `/users/{uid}` writes, orders, and profile updates for unverified accounts. |
| Safe React Rendering & No Secrets Exposure | `src/` | Uses React JSX text bindings throughout (no raw HTML injection) and keeps only public Firebase client config without hardcoded private secrets. |
| Dependency Audit | `package.json` | Ran `bun audit`; the 5 transitive advisories reported sit in unused `@firebase/*-compat` server/RTDB sub-packages and dev-only `eslint` tooling (`minimatch`), none of which are bundled or executed at runtime. |

## PoC Verification

### Order Total & Catalog Price Tampering

#### Summary
| Field | Value |
|---|---|
| Issue Type | Insufficient Server-Side Order Monetary Validation |
| Impact | High |
| Affected File | `firestore.rules:138-147`, `firestore.rules:285-287`, `firestore.rules:318` |
| Test Scenario | Authenticated customer submits a batch create on `/orders/ord_1` with `orderType: "delivery"`, `items: [{ mealId: "ff-burger-simple", price: 1, quantity: 1 }]`, `subtotal: 1`, `deliveryFee: 0`, `total: 1` (bypassing client UI). |

#### How It Was Fixed
`isValidOrder()` and `match /orders/{orderId}` `allow create` in `firestore.rules` now enforce exact subtotal/delivery/total arithmetic, verify `items[0]` price and availability against the `/meals` catalog on the server, and require `/notifications/{orderId}` `total` to match `getAfter(/orders/{orderId}).data.total`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Tampered order create arrives at `/orders/ord_1` | Evaluated by `match /orders/{orderId}` `allow create` (`firestore.rules:274`) |
| 2 | `isValidOrder(incoming())` checks `deliveryFee == 1500` for `delivery`, `subtotal == items[0].price * quantity`, and `total == subtotal + deliveryFee` (`firestore.rules:138-147`) | Fails validation (`total: 1 != 1501` and `deliveryFee: 0 != 1500`) |
| 3 | Even if arithmetic matched with `price: 1`, `get(/databases/$(database)/documents/meals/ff-burger-simple).data.price == incoming().items[0].price` checks the live catalog price (`firestore.rules:286`) | **Rejected (`PERMISSION_DENIED`)** |

#### Conclusion
**Fix Verified** - Tampered totals, waived delivery fees, and altered catalog item prices are rejected server-side by Firestore security rules.

### Unsafe Dynamic Image Source Scheme

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Image Source Scheme |
| Impact | Medium |
| Affected File | `src/components/MealArtwork.tsx:10-20`, `src/components/AdminDashboard.tsx:428-438` |
| Test Scenario | Dish record contains `imageKey: "javascript:alert(1)"` or `"data:image/svg+xml;base64,..."` passed into `<MealArtwork />`. |

#### How It Was Fixed
Added `isSafeImageSrc()` in `src/components/MealArtwork.tsx` and matching pre-save validation in `src/components/AdminDashboard.tsx` so only local asset paths, `http(s)://` URLs, `svg:*` preset identifiers, or raster `data:image/(jpeg|jpg|png|webp|gif);base64,...` strings are accepted.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Untrusted `imageKey` enters `MealArtwork` | Evaluated by `isSafeImageSrc(imageKey)` (`src/components/MealArtwork.tsx:10`) |
| 2 | Prefix and regex checks reject non-allowlisted schemes (`safeSrc` becomes `""`) | Falls into safe SVG fallback branch (`src/components/MealArtwork.tsx:22`) |
| 3 | Render completes without passing unsafe URI to `<img src>` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Disallowed schemes are blocked before save and safely ignored during rendering.
