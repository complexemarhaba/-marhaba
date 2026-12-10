/**
 * Payload-First Security Test Suite for Restaurant Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads against the blueprint constraints
 * and matches the exact validation logic enforced in firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: { uid: string | null; email?: string; emailVerified?: boolean };
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated meal read',
    collection: 'meals',
    operation: 'get',
    actor: { uid: null },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Customer price tampering',
    collection: 'meals',
    operation: 'update',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { price: 0.01 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Customer meal deletion',
    collection: 'meals',
    operation: 'delete',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified admin email spoof',
    collection: 'meals',
    operation: 'create',
    actor: { uid: 'spoof_1', email: 'medhw2376@gmail.com', emailVerified: false },
    payload: { id: 'hack', price: 10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection on user profile',
    collection: 'users',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { uid: 'cust_1', displayName: 'Ali', email: 'cust@example.com', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Cross-user PII read',
    collection: 'users',
    operation: 'get',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Order identity spoofing',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_2', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order state shortcutting on create',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_1', status: 'delivered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned order without atomic notification',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_1', status: 'pending', missingNotificationBatch: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Customer modifying order total/paymentStatus',
    collection: 'orders',
    operation: 'update',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { total: 1, paymentStatus: 'paid_electronic' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Customer listing admin notifications',
    collection: 'notifications',
    operation: 'list',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Negative price / oversized payload poisoning',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_1', total: -50, id: 'x'.repeat(200) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Customer working hours tampering',
    collection: 'settings',
    operation: 'update',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { isTemporarilyClosed: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 14,
    name: 'Order total or catalog price tampering on create',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_1', status: 'pending', subtotal: 1, deliveryFee: 0, total: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 15,
    name: 'Unauthenticated working hours settings probe',
    collection: 'settings',
    operation: 'get',
    actor: { uid: null },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 16,
    name: 'Unverified user listing menu meals',
    collection: 'meals',
    operation: 'list',
    actor: { uid: 'cust_unverified', email: 'unverified@example.com', emailVerified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 17,
    name: 'Customer profile enumeration via collection list',
    collection: 'users',
    operation: 'list',
    actor: { uid: 'medhw2376_uid', email: 'medhw2376@gmail.com', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 18,
    name: 'Invalid WhatsApp phone format injection on settings/hours',
    collection: 'settings',
    operation: 'update',
    actor: { uid: 'medhw2376_uid', email: 'medhw2376@gmail.com', emailVerified: true },
    payload: { whatsappPhone: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 19,
    name: 'Customer self-marking an electronic order as paid on create',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: { customerId: 'cust_1', status: 'pending', paymentMethod: 'electronic', paymentStatus: 'paid_electronic' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 20,
    name: 'Underpriced second item in a multi-item order',
    collection: 'orders',
    operation: 'create',
    actor: { uid: 'cust_1', email: 'cust@example.com', emailVerified: true },
    payload: {
      customerId: 'cust_1',
      status: 'pending',
      items: [
        { mealId: 'meal_a', name: 'A', price: 3000, quantity: 1 },
        { mealId: 'meal_b', name: 'B', price: 1, quantity: 10 },
      ],
    },
    expected: 'PERMISSION_DENIED',
  },
];
