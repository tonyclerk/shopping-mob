import {
    formatPayPalAmount,
    parsePayPalError,
    PAYPAL_APPLICATION_CONTEXT,
    PAYPAL_CONFIG,
    PAYPAL_INTENT,
    PAYPAL_STATUS,
} from "../config/paypalConfig";
import { auth } from "./firebase";

/**
 * Encode credentials to base64 (React Native / Hermes compatible)
 * Pure-JS implementation — no Buffer, no btoa quirks.
 */
const encodeBase64 = (str: string): string => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let result = "";
  let i = 0;
  while (i < str.length) {
    const a = str.charCodeAt(i++);
    const b = i < str.length ? str.charCodeAt(i++) : 0;
    const c = i < str.length ? str.charCodeAt(i++) : 0;
    result +=
      chars[a >> 2] +
      chars[((a & 3) << 4) | (b >> 4)] +
      (i - 1 < str.length || b ? chars[((b & 15) << 2) | (c >> 6)] : "=") +
      (i < str.length || c ? chars[c & 63] : "=");
  }
  return result;
};

/**
 * Get PayPal Access Token
 */
export const getPayPalAccessToken = async (): Promise<string> => {
  try {
    const credentials = `${PAYPAL_CONFIG.clientId}:${PAYPAL_CONFIG.secret}`;
    const authEncoded = encodeBase64(credentials);

    const response = await fetch(`${PAYPAL_CONFIG.apiBase}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Language": "en_US",
        Authorization: `Basic ${authEncoded}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        parsePayPalError(error) || `PayPal API Error: ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error("Error getting PayPal access token:", error);
    throw error;
  }
};

/**
 * Create a PayPal order
 */
export interface CreatePayPalOrderParams {
  amount: number;
  currency?: string;
  orderId?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export const createPayPalOrder = async (
  params: CreatePayPalOrderParams,
): Promise<string> => {
  try {
    const accessToken = await getPayPalAccessToken();

    const response = await fetch(
      `${PAYPAL_CONFIG.apiBase}/v2/checkout/orders`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          intent: PAYPAL_INTENT.CAPTURE,
          purchase_units: [
            {
              amount: {
                currency_code: params.currency || PAYPAL_CONFIG.defaultCurrency,
                value: formatPayPalAmount(params.amount),
                breakdown: {
                  item_total: {
                    currency_code:
                      params.currency || PAYPAL_CONFIG.defaultCurrency,
                    value: formatPayPalAmount(params.amount * 0.9), // 90% items, 10% fees/shipping
                  },
                  shipping: {
                    currency_code:
                      params.currency || PAYPAL_CONFIG.defaultCurrency,
                    value: formatPayPalAmount(params.amount * 0.1),
                  },
                },
              },
              reference_id: params.orderId || "order_" + Date.now(),
              items: [
                {
                  name: "Shopping App Purchase",
                  quantity: "1",
                  unit_amount: {
                    currency_code:
                      params.currency || PAYPAL_CONFIG.defaultCurrency,
                    value: formatPayPalAmount(params.amount * 0.9),
                  },
                },
              ],
            },
          ],
          application_context: {
            return_url:
              params.returnUrl || `exp://localhost:8081/?orderCreated=true`,
            cancel_url:
              params.cancelUrl || `exp://localhost:8081/?orderCancelled=true`,
            ...PAYPAL_APPLICATION_CONTEXT,
          },
        }),
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        parsePayPalError(error) || `Failed to create PayPal order`,
      );
    }

    const data = await response.json();
    return data.id; // Return the order ID
  } catch (error) {
    console.error("Error creating PayPal order:", error);
    throw error;
  }
};

/**
 * Capture a PayPal order
 */
export const capturePayPalOrder = async (orderId: string): Promise<any> => {
  try {
    console.log(`[PayPal] Attempting to capture order: ${orderId}`);

    const accessToken = await getPayPalAccessToken();

    const response = await fetch(
      `${PAYPAL_CONFIG.apiBase}/v2/checkout/orders/${orderId}/capture`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error(`[PayPal] Capture failed for order ${orderId}:`, error);
      throw new Error(
        parsePayPalError(error) || "Failed to capture PayPal order",
      );
    }

    const data = await response.json();
    console.log(`[PayPal] Order captured successfully:`, data);
    return data;
  } catch (error) {
    console.error("Error capturing PayPal order:", error);
    throw error;
  }
};

/**
 * Get PayPal order details
 */
export const getPayPalOrderDetails = async (orderId: string): Promise<any> => {
  try {
    const accessToken = await getPayPalAccessToken();

    const response = await fetch(
      `${PAYPAL_CONFIG.apiBase}/v2/checkout/orders/${orderId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        parsePayPalError(error) || "Failed to get PayPal order details",
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error getting PayPal order details:", error);
    throw error;
  }
};

/**
 * Verify PayPal payment
 */
export const verifyPayPalPayment = async (
  orderId: string,
): Promise<{ success: boolean; transactionId?: string; details?: any }> => {
  try {
    const orderDetails = await getPayPalOrderDetails(orderId);

    if (
      orderDetails.status === PAYPAL_STATUS.COMPLETED ||
      orderDetails.status === PAYPAL_STATUS.APPROVED
    ) {
      const capture = orderDetails.purchase_units?.[0]?.payments?.captures?.[0];
      return {
        success: true,
        transactionId: capture?.id,
        details: orderDetails,
      };
    }

    return { success: false, details: orderDetails };
  } catch (error) {
    console.error("Error verifying PayPal payment:", error);
    return { success: false };
  }
};

/**
 * Handle PayPal payment completion
 */
export interface PayPalPaymentResult {
  paypalOrderId: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  payerEmail?: string;
}

export const handlePayPalPaymentCompletion = async (
  paypalOrderId: string,
  amount: number,
  currency: string = "USD",
): Promise<PayPalPaymentResult> => {
  try {
    // Verify the payment
    const verification = await verifyPayPalPayment(paypalOrderId);

    if (!verification.success) {
      throw new Error("Payment verification failed");
    }

    const transactionId = verification.transactionId || paypalOrderId;
    const payerEmail =
      verification.details?.payer?.email_address ||
      auth.currentUser?.email ||
      "unknown@example.com";

    return {
      paypalOrderId,
      transactionId,
      amount,
      currency,
      status: "COMPLETED",
      payerEmail,
    };
  } catch (error) {
    console.error("Error handling PayPal payment completion:", error);
    throw error;
  }
};
