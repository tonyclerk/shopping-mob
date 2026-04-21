import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { getPayPalCheckoutUrl } from "../config/paypalConfig";
import {
    capturePayPalOrder,
    createPayPalOrder,
    getPayPalOrderDetails,
    handlePayPalPaymentCompletion,
} from "../services/paypalService";

interface PayPalButtonProps {
  amount: number;
  currency?: string;
  orderId?: string;
  onSuccess: (result: {
    paypalOrderId: string;
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
  }) => void;
  onError: (error: string) => void;
  isLoading?: boolean;
  isDark?: boolean;
  sw?: (v: number) => number;
  sh?: (v: number) => number;
  style?: object;
}

/**
 * PayPal Checkout Button Component for React Native
 * Handles the full PayPal payment flow
 */
export const PayPalButton: React.FC<PayPalButtonProps> = ({
  amount,
  currency = "USD",
  orderId,
  onSuccess,
  onError,
  isLoading = false,
  isDark = false,
  sw = (v) => v,
  sh = (v) => v,
  style,
}) => {
  const [loading, setLoading] = useState(false);
  const [paypalOrderId, setPaypalOrderId] = useState<string | null>(null);

  // Set up deep linking for PayPal return URL
  const returnUrl = Linking.createURL("paypal-return");
  const cancelUrl = Linking.createURL("paypal-cancel");

  useEffect(() => {
    // Handle deep links for PayPal return/cancel
    const subscription = Linking.addEventListener("url", handleDeepLink);

    return () => subscription.remove();
  }, [paypalOrderId]);

  const handleDeepLink = async (event: { url: string }) => {
    const url = event.url;
    console.log("[PayPal] Deep link received:", url);

    if (url.includes("paypal-return") && paypalOrderId) {
      console.log(
        "[PayPal] Processing payment return with orderId:",
        paypalOrderId,
      );
      await handlePaymentReturn(paypalOrderId);
    } else if (url.includes("paypal-cancel")) {
      console.log("[PayPal] Payment cancelled by user");
      setLoading(false);
      onError("Payment cancelled by user");
    } else {
      console.log("[PayPal] Unknown deep link:", url);
    }
  };

  const handlePaymentReturn = async (ppOrderId: string) => {
    try {
      setLoading(true);

      // First, get the order details to check status
      const orderDetails = await getPayPalOrderDetails(ppOrderId);

      console.log("Order details:", orderDetails);

      // Check if order is in APPROVED state
      if (orderDetails.status !== "APPROVED") {
        throw new Error(
          `Order not approved. Status: ${orderDetails.status}. Please try again.`,
        );
      }

      // Now capture the order
      const captureResult = await capturePayPalOrder(ppOrderId);

      console.log("Capture result:", captureResult);

      if (
        captureResult.status === "COMPLETED" ||
        captureResult.status === "APPROVED"
      ) {
        // Handle completion
        const paymentResult = await handlePayPalPaymentCompletion(
          ppOrderId,
          amount,
          currency,
        );

        setPaypalOrderId(null);
        onSuccess(paymentResult);
      } else {
        throw new Error(`Unexpected order status: ${captureResult.status}`);
      }
    } catch (error: any) {
      console.error("Error handling PayPal return:", error);
      onError(error.message || "Failed to process PayPal payment");
    } finally {
      setLoading(false);
      setPaypalOrderId(null);
    }
  };

  const handlePayPalPress = async () => {
    try {
      setLoading(true);

      // Step 1: Create PayPal order
      const ppOrderId = await createPayPalOrder({
        amount,
        currency,
        orderId,
        returnUrl,
        cancelUrl,
      });

      setPaypalOrderId(ppOrderId);

      // Step 2: Open PayPal approval link in browser
      const approveUrl = getPayPalCheckoutUrl(ppOrderId);

      // Open in browser
      const result = await WebBrowser.openBrowserAsync(approveUrl);

      if (result.type === "cancel") {
        setLoading(false);
        onError("Payment cancelled by user");
        setPaypalOrderId(null);
      }
      // The return is handled by the deep link listener
    } catch (error: any) {
      console.error("Error initiating PayPal payment:", error);
      onError(error.message || "Failed to initiate PayPal payment");
      setLoading(false);
      setPaypalOrderId(null);
    }
  };

  const buttonColor = isDark ? "#0070BA" : "#003087";
  const buttonTextColor = "#FFFFFF";

  return (
    <TouchableOpacity
      onPress={handlePayPalPress}
      disabled={loading || isLoading}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          paddingHorizontal: sw(24),
          paddingVertical: sh(12),
          borderRadius: 8,
          backgroundColor: buttonColor,
          opacity: loading || isLoading ? 0.7 : 1,
        },
        style,
      ]}
    >
      <View style={styles.buttonContent}>
        {loading || isLoading ? (
          <>
            <ActivityIndicator size="small" color={buttonTextColor} />
            <Text
              style={[
                styles.buttonText,
                { color: buttonTextColor, marginLeft: 8 },
              ]}
            >
              Processing...
            </Text>
          </>
        ) : (
          <>
            <MaterialCommunityIcons
              name="paypal"
              size={sw(20)}
              color={buttonTextColor}
            />
            <Text
              style={[
                styles.buttonText,
                { color: buttonTextColor, marginLeft: 8 },
              ]}
            >
              PayPal Checkout
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContent: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
