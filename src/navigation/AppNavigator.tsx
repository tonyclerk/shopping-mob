import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { useAuth } from "../context/AuthContext";
import AccessoriesCollectionScreen from "../screens/AccessoriesCollectionScreen";
import AddPaymentScreen from "../screens/AddPaymentScreen";
import AddressesScreen from "../screens/AddressesScreen";
import BagsCollectionScreen from "../screens/BagsCollectionScreen";
import BeautyCollectionScreen from "../screens/BeautyCollectionScreen";
import { CartScreen } from "../screens/CartScreen";
import { CheckoutScreen } from "../screens/CheckoutScreen";
import { CheckYourMailScreen } from "../screens/CheckYourMailScreen";
import { EditAddressScreen } from "../screens/EditAddressScreen";
import { EmailUsScreen } from "../screens/EmailUsScreen";
import EyewearCollectionScreen from "../screens/EyewearCollectionScreen";
import { FeaturedBrandsScreen } from "../screens/FeaturedBrandsScreen";
import { ForgotPasswordScreen } from "../screens/ForgotPasswordScreen";
import { HelpSupportScreen } from "../screens/HelpSupportScreen";
import HomeScreen from "../screens/HomeScreen";
import LiveChatScreen from "../screens/LiveChatScreen";
import { LoginScreen } from "../screens/LoginScreen";
import MenCollectionScreen from "../screens/MenCollectionScreen";
import MonthlyOffersScreen from "../screens/MonthlyOffersScreen";
import { MyOrdersScreen } from "../screens/MyOrdersScreen";
import { NotificationsListScreen } from "../screens/NotificationsListScreen";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import OfferCollectionScreen from "../screens/OfferCollectionScreen";
import OrderConfirmedScreen from "../screens/OrderConfirmedScreen";
import { OrderDetailScreen } from "../screens/OrderDetailScreen";
import { PaymentMethodsScreen } from "../screens/PaymentMethodsScreen";
import { PaymentScreen } from "../screens/PaymentScreen";
import { PreferencesScreen } from "../screens/PreferencesScreen";
import PrivacyPolicyScreen from "../screens/PrivacyScreen";
import ProductDetailScreen from "../screens/ProductDetailScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { ReturnScreen } from "../screens/Returnscreen";
import { SearchScreen } from "../screens/SearchScreen";
import ShoesCollectionScreen from "../screens/ShoesCollectionScreen";
import { SignupScreen } from "../screens/SignupScreen";
import TermsOfServiceScreen from "../screens/TermsOfServiceScreen";
import WatchesCollectionScreen from "../screens/WatchesCollectionScreen";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { WishlistScreen } from "../screens/WishlistScreen";
import WomenCollectionScreen from "../screens/WomenCollectionScreen";
import { colors } from "../theme/colors";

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
  ProductDetail: {
    name: string;
    image: any;
    rating: number;
    reviews: number;
    price: number;
    colors?: string[];
  };
  Wishlist: undefined;
  Cart: undefined;
  Checkout:
    | {
        cartItems?: CartItemParam[];
        subtotal?: number;
        shippingCost?: number;
        tax?: number;
        total?: number;
      }
    | undefined;
  Payment:
    | {
        cartItems?: CartItemParam[];
        subtotal?: number;
        shippingCost?: number;
        tax?: number;
        total?: number;
      }
    | undefined;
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
  Return:
    | {
        order?: any;
        orderId?: string;
      }
    | undefined;
  NotificationsList: undefined;
  Notifications: undefined;
  Profile: undefined;
  Addresses: undefined;
  EditAddress:
    | {
        address?: {
          id?: string;
          title?: string;
          name?: string;
          phone?: string;
          street?: string;
          city?: string;
          isDefault?: boolean;
        };
      }
    | undefined;
  PaymentMethods: undefined;
  AddPayment: undefined;
  Preferences: undefined;
  HelpSupport: undefined;
  LiveChat: undefined;
  EmailUs: undefined;
  FeaturedBrands:
    | {
        category?: string;
        brand?: string;
        headerTitle?: string;
        view?: "brands" | "products";
      }
    | undefined;
  OfferCollection:
    | {
        offerKey: "handbags" | "footwear" | "watches" | "mens-suits";
      }
    | undefined;
  MonthlyOffers: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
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
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      {user ? (
        <>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ headerShown: false, headerBackVisible: false }}
          />
          <Stack.Screen
            name="Search"
            component={SearchScreen}
            options={{ headerShown: false }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Signup"
            component={SignupScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CheckYourMail"
            component={CheckYourMailScreen}
            options={{ headerShown: false }}
          />
        </>
      )}
      <Stack.Screen
        name="WomenCollection"
        component={WomenCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MenCollection"
        component={MenCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AccessoriesCollection"
        component={AccessoriesCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ShoesCollection"
        component={ShoesCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WatchesCollection"
        component={WatchesCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EyewearCollection"
        component={EyewearCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BagsCollection"
        component={BagsCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BeautyCollection"
        component={BeautyCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: "Product", headerShown: false }}
      />
      <Stack.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderConfirmed"
        component={OrderConfirmedScreen}
        options={{ headerBackVisible: false, headerShown: false }}
      />
      <Stack.Screen
        name="MyOrders"
        component={MyOrdersScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Return"
        component={ReturnScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="NotificationsList"
        component={NotificationsListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Addresses"
        component={AddressesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EditAddress"
        component={EditAddressScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaymentMethods"
        component={PaymentMethodsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddPayment"
        component={AddPaymentScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Preferences"
        component={PreferencesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupportScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LiveChat"
        component={LiveChatScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EmailUs"
        component={EmailUsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FeaturedBrands"
        component={FeaturedBrandsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OfferCollection"
        component={OfferCollectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MonthlyOffers"
        component={MonthlyOffersScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TermsOfService"
        component={TermsOfServiceScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
