// Page size query default
export const PAGE_SIZE = 20;

// Upload Dialog defaults
export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 5 * 1000 * 1000; // 5MB

// Permissions visible in Role table
export const PERMISSION_VISIBLE_COUNT = 6;

// Role filters for the business member directory pages
export const STAFF_ROLE_FILTER = { excludeRole: ["customer", "vendor"] };
export const CUSTOMER_ROLE_FILTER = { role: ["customer"] };
export const VENDOR_ROLE_FILTER = { role: ["vendor"] };
