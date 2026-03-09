import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import HomeScreen  from '../screens/HomeScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import { CartScreen } from '../screens/CartScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { PaymentScreen } from '../screens/PaymentScreen';
import OrderConfirmedScreen from '../screens/OrderConfirmedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { CheckYourMailScreen } from '../screens/CheckYourMailScreen';
import { SearchScreen } from '../screens/SearchScreen';
import WomenCollectionScreen from '../screens/WomenCollectionScreen';
import MenCollectionScreen from '../screens/MenCollectionScreen';
import AccessoriesCollectionScreen from '../screens/AccessoriesCollectionScreen';
import ShoesCollectionScreen from '../screens/ShoesCollectionScreen';
import WatchesCollectionScreen from '../screens/WatchesCollectionScreen';
import EyewearCollectionScreen from '../screens/EyewearCollectionScreen';
import BagsCollectionScreen from '../screens/BagsCollectionScreen';
import BeautyCollectionScreen from '../screens/BeautyCollectionScreen';
import { WishlistScreen } from '../screens/WishlistScreen';
import { MyOrdersScreen } from '../screens/MyOrdersScreen';
import { OrderDetailScreen } from '../screens/OrderDetailScreen';
import { NotificationsListScreen } from '../screens/NotificationsListScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import AddressesScreen from '../screens/AddressesScreen';
import { EditAddressScreen } from '../screens/EditAddressScreen';
import { PaymentMethodsScreen } from '../screens/PaymentMethodsScreen';
import AddPaymentScreen from '../screens/AddPaymentScreen';
import { PreferencesScreen } from '../screens/PreferencesScreen';
import { HelpSupportScreen } from '../screens/HelpSupportScreen';
import LiveChatScreen from '../screens/LiveChatScreen';
import { EmailUsScreen } from '../screens/EmailUsScreen';
import { FeaturedBrandsScreen } from '../screens/FeaturedBrandsScreen';
import { colors } from '../theme/colors';
import { useAuth } from "../context/AuthContext";

type CartItemParam = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  bg?: string;
};

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  CheckYourMail: { email?: string };
  Home: undefined;
  Search: undefined;
  WomenCollection: undefined;
  MenCollection: undefined;
  AccessoriesCollection: undefined;
  ShoesCollection: undefined;
  WatchesCollection: undefined;
  EyewearCollection: undefined;
  BagsCollection: undefined;
  BeautyCollection: undefined;
  ProductDetail: { name: string; image: any; rating: number; reviews: number; price: number; colors?: string[] };
  Wishlist: undefined;
  Cart: undefined;
  Checkout: { cartItems?: CartItemParam[]; subtotal?: number } | undefined;
  Payment: { cartItems?: CartItemParam[]; subtotal?: number } | undefined;
  OrderConfirmed: { orderNumber?: string } | undefined;
  MyOrders: undefined;
  OrderDetail:
    | {
        orderId?: string;
        orderNumber?: string;
        date?: string;
        price?: number;
        status?: string;
      }
    | undefined;
  NotificationsList: undefined;
  Notifications: undefined;
  Profile: undefined;
  Addresses: undefined;
  EditAddress: undefined;
  PaymentMethods: undefined;
  AddPayment: undefined;
  Preferences: undefined;
  HelpSupport: undefined;
  LiveChat: undefined;
  EmailUs: undefined;
  FeaturedBrands: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <Stack.Navigator
      initialRouteName={user ? "Home" : "Welcome"}
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      {user ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerBackVisible: false }} />
          <Stack.Screen name="Search" component={SearchScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CheckYourMail" component={CheckYourMailScreen} options={{ headerShown: false }} />
        </>
      )}
      <Stack.Screen name="WomenCollection" component={WomenCollectionScreen} />
      <Stack.Screen name="MenCollection" component={MenCollectionScreen} />
      <Stack.Screen name="AccessoriesCollection" component={AccessoriesCollectionScreen} />
      <Stack.Screen name="ShoesCollection" component={ShoesCollectionScreen} />
      <Stack.Screen name="WatchesCollection" component={WatchesCollectionScreen} />
      <Stack.Screen name="EyewearCollection" component={EyewearCollectionScreen} />
      <Stack.Screen name="BagsCollection" component={BagsCollectionScreen} />
      <Stack.Screen name="BeautyCollection" component={BeautyCollectionScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product' }} />
      <Stack.Screen name="Wishlist" component={WishlistScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="OrderConfirmed" component={OrderConfirmedScreen} options={{ headerBackVisible: false }} />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="NotificationsList" component={NotificationsListScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="EditAddress" component={EditAddressScreen} />
      <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
      <Stack.Screen name="AddPayment" component={AddPaymentScreen} />
      <Stack.Screen name="Preferences" component={PreferencesScreen} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
      <Stack.Screen name="LiveChat" component={LiveChatScreen} />
      <Stack.Screen name="EmailUs" component={EmailUsScreen} />
      <Stack.Screen name="FeaturedBrands" component={FeaturedBrandsScreen} />
    </Stack.Navigator>
  );
}
