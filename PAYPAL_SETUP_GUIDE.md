# PayPal Integration Guide

This guide explains how to set up and use PayPal payments in your Shopping App.

## Setup Instructions

### 1. Create PayPal Developer Account

1. Go to https://developer.paypal.com/dashboard/
2. Sign up or log in with your PayPal account
3. Create a new app in the Sandbox environment (for testing)
4. From the app details, copy:
   - **Client ID** (public)
   - **Secret** (keep private)

### 2. Add Credentials to Environment Variables

1. Create a `.env` file in the root directory (copy from `.env.example`):

   ```bash
   cp .env.example .env
   ```

2. Add your PayPal credentials:

   ```
   EXPO_PUBLIC_PAYPAL_CLIENT_ID=your_client_id_here
   EXPO_PUBLIC_PAYPAL_SECRET=your_secret_here
   EXPO_PUBLIC_PAYPAL_MODE=sandbox
   ```

3. **IMPORTANT**: Never commit `.env` file to version control. It's already in `.gitignore`.

### 3. Install Required Dependencies

The required packages are already in `package.json`:

- `@paypal/react-paypal-js` - React PayPal component library
- `expo-web-browser` - For opening PayPal checkout in browser
- `expo-linking` - For handling PayPal return URLs

If you need to reinstall:

```bash
npm install
```

### 4. Configure Deep Linking (Optional but Recommended)

For better payment confirmation handling, configure deep linking in `app.json`:

```json
{
  "expo": {
    "scheme": "shopping-app",
    "plugins": [
      [
        "expo-router",
        {
          "origin": "https://yourdomain.com"
        }
      ]
    ]
  }
}
```

## How to Use

### Payment Flow

1. **User selects PayPal** on the Payment Screen
2. **Click PayPal Checkout button**
3. **Browser opens** to PayPal login/approval page
4. **User approves** the payment on PayPal
5. **Returns to app** with confirmation
6. **Payment is captured** and order is placed
7. **Confirmation screen** shows order details

### Components

#### PayPalButton Component

Location: `src/components/PayPalButton.tsx`

Props:

- `amount` (number) - Payment amount
- `currency` (string) - Currency code (default: "USD")
- `orderId` (string) - Your internal order ID
- `onSuccess` (function) - Called on successful payment
- `onError` (function) - Called on payment error
- `isLoading` (boolean) - Show loading state
- `isDark` (boolean) - Dark mode support
- `sw` (function) - Screen width scaling function
- `sh` (function) - Screen height scaling function

Example:

```tsx
<PayPalButton
  amount={99.99}
  currency="USD"
  orderId="order_12345"
  onSuccess={(result) => {
    console.log("Payment successful:", result.transactionId);
  }}
  onError={(error) => {
    console.error("Payment failed:", error);
  }}
  isDark={isDark}
  sw={sw}
  sh={sh}
/>
```

#### PayPal Service

Location: `src/services/paypalService.ts`

Main functions:

- `getPayPalAccessToken()` - Get OAuth token
- `createPayPalOrder(params)` - Create order
- `capturePayPalOrder(orderId)` - Capture payment
- `getPayPalOrderDetails(orderId)` - Get order status
- `verifyPayPalPayment(orderId)` - Verify payment completion
- `handlePayPalPaymentCompletion()` - Handle successful payment

## Testing

### Using Sandbox Credentials

1. Keep `EXPO_PUBLIC_PAYPAL_MODE=sandbox` in `.env`
2. Use PayPal test accounts:
   - **Buyer account**: Create in PayPal Developer Dashboard
   - **Seller account**: Use your business account

### Test Cards

PayPal Sandbox doesn't use card numbers. Instead:

1. Log in with your test buyer account
2. Test payment flow goes through PayPal's test environment

### Testing Locally

To test with your local Expo app:

1. The default return URL is `exp://localhost:8081/?orderCreated=true`
2. If testing on device, update the URL in `paypalService.ts`
3. After payment, you'll be deep-linked back to the app

## Going Live

### Before Production

1. **Update environment variables**:

   ```
   EXPO_PUBLIC_PAYPAL_MODE=live
   EXPO_PUBLIC_PAYPAL_CLIENT_ID=your_live_client_id
   EXPO_PUBLIC_PAYPAL_SECRET=your_live_secret
   ```

2. **Update return URLs** in `paypalService.ts` to your production domain

3. **Test thoroughly** with small amounts

4. **Set up webhook handlers** for server-side payment verification

### Production Checklist

- [ ] Use live PayPal credentials
- [ ] Update deep linking for production domain
- [ ] Implement webhook verification
- [ ] Set up proper error handling and logging
- [ ] Store transaction IDs in database
- [ ] Implement receipt generation
- [ ] Set up refund handling
- [ ] Test payment scenarios

## Troubleshooting

### "Failed to get PayPal access token"

- Check that `EXPO_PUBLIC_PAYPAL_CLIENT_ID` and `EXPO_PUBLIC_PAYPAL_SECRET` are correct
- Verify the mode is set correctly (sandbox vs live)
- Check internet connection

### "Payment cancelled by user"

- This is normal - user clicked "Cancel" on PayPal
- Handle gracefully in your UI

### "Payment verification failed"

- Check that the PayPal order ID is valid
- Ensure API credentials are correct
- Verify the order status on PayPal developer dashboard

### Deep linking not working

- Verify `scheme` is configured in `app.json`
- Test with `expo-router` proper configuration
- Check that return URL matches deep link scheme

## Security Best Practices

1. **Never commit `.env` file** - Use `.env.example` for reference
2. **Keep secret safe** - Don't expose `EXPO_PUBLIC_PAYPAL_SECRET` in frontend
3. **Verify payments server-side** - Don't trust client-side confirmation alone
4. **Use HTTPS** - Always use HTTPS for payment URLs
5. **Store transaction IDs** - Keep records of all PayPal transactions
6. **Implement webhooks** - Set up PayPal webhooks for payment verification

## Additional Resources

- [PayPal Developer Documentation](https://developer.paypal.com/docs/)
- [PayPal API Reference](https://developer.paypal.com/api/rest/)
- [PayPal Checkout Integration Guide](https://developer.paypal.com/docs/checkout/)
- [React PayPal JS Library](https://github.com/paypal/paypal-js)

## File Locations

- Service: `src/services/paypalService.ts`
- Component: `src/components/PayPalButton.tsx`
- Integration: `src/screens/PaymentScreen.tsx`
- Configuration: `.env` file

## Support

For issues or questions:

1. Check PayPal Developer Dashboard
2. Review error messages in app console
3. Check `paypalService.ts` for detailed error handling
4. Refer to official PayPal documentation
