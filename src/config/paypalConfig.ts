/**
 * PayPal Configuration and Utilities
 * Central place for PayPal-related configurations
 */

// PayPal Configuration from Environment Variables
export const PAYPAL_CONFIG = {
  // API Credentials
  clientId: process.env.EXPO_PUBLIC_PAYPAL_CLIENT_ID || "",
  secret: process.env.EXPO_PUBLIC_PAYPAL_SECRET || "",

  // Environment
  mode: (process.env.EXPO_PUBLIC_PAYPAL_MODE || "sandbox") as
    | "sandbox"
    | "live",

  // API Endpoints
  apiBase:
    (process.env.EXPO_PUBLIC_PAYPAL_MODE || "sandbox") === "live"
      ? "https://api.paypal.com"
      : "https://api.sandbox.paypal.com",

  // Web URLs
  checkoutUrl:
    (process.env.EXPO_PUBLIC_PAYPAL_MODE || "sandbox") === "live"
      ? "https://www.paypal.com/checkoutnow"
      : "https://www.sandbox.paypal.com/checkoutnow",

  // Deep Linking
  deepLinkScheme: "shopping-app",
  returnPath: "paypal-return",
  cancelPath: "paypal-cancel",

  // Default Currency
  defaultCurrency: "EUR",

  // Timeout
  requestTimeout: 10000, // milliseconds
};

/**
 * Validate PayPal Configuration
 */
export const validatePayPalConfig = (): {
  valid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (!PAYPAL_CONFIG.clientId) {
    errors.push(
      "Missing EXPO_PUBLIC_PAYPAL_CLIENT_ID in environment variables",
    );
  }

  if (!PAYPAL_CONFIG.secret) {
    errors.push("Missing EXPO_PUBLIC_PAYPAL_SECRET in environment variables");
  }

  if (!["sandbox", "live"].includes(PAYPAL_CONFIG.mode)) {
    errors.push(
      `Invalid EXPO_PUBLIC_PAYPAL_MODE: ${PAYPAL_CONFIG.mode}. Must be 'sandbox' or 'live'.`,
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Format amount for PayPal API (always 2 decimal places)
 */
export const formatPayPalAmount = (amount: number): string => {
  return amount.toFixed(2);
};

/**
 * Parse PayPal error response
 */
export const parsePayPalError = (error: any): string => {
  if (typeof error === "string") {
    return error;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.details?.[0]?.issue) {
    return error.details[0].issue;
  }

  if (error?.name) {
    return `${error.name}: ${error.message || "Unknown error"}`;
  }

  return "An unknown PayPal error occurred";
};

/**
 * Check if PayPal configuration is in development/testing mode
 */
export const isPayPalSandbox = (): boolean => {
  return PAYPAL_CONFIG.mode === "sandbox";
};

/**
 * Get PayPal checkout URL for an order
 */
export const getPayPalCheckoutUrl = (paypalOrderId: string): string => {
  return `${PAYPAL_CONFIG.checkoutUrl}?token=${paypalOrderId}`;
};

/**
 * PayPal Payment Status Constants
 */
export const PAYPAL_STATUS = {
  CREATED: "CREATED",
  SAVED: "SAVED",
  APPROVED: "APPROVED",
  VOIDED: "VOIDED",
  COMPLETED: "COMPLETED",
  PAYER_ACTION_REQUIRED: "PAYER_ACTION_REQUIRED",
} as const;

/**
 * PayPal Intent Constants
 */
export const PAYPAL_INTENT = {
  CAPTURE: "CAPTURE",
  AUTHORIZE: "AUTHORIZE",
} as const;

/**
 * Default PayPal Order Context Settings
 */
export const PAYPAL_APPLICATION_CONTEXT = {
  brandName: "Shopping App",
  locale: "en-US",
  landingPage: "BILLING" as const,
  userAction: "PAY_NOW" as const,
  shippingPreference: "NO_SHIPPING" as const,
};
