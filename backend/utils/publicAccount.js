// Only current account fields may leave the API. Historical fields stored in
// MongoDB must not reappear through hydration, lean queries, or populated users.
const fields = [
  '_id', 'id', 'name', 'email', 'phone', 'address', 'provider', 'role', 'status',
  'verified', 'profilePic', 'notificationEmail', 'isNotificationEmailActive',
  'hasSalesAccess', 'salesRequestStatus', 'rentWishlist', 'saleWishlist',
  'createdAt', 'updatedAt', 'vehicles',
];

export const publicAccount = (account) => Object.fromEntries(
  fields.filter((field) => Object.hasOwn(account, field)).map((field) => [field, account[field]])
);

export const accountTransform = (_document, result) => publicAccount(result);
