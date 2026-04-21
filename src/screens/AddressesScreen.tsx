import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import React, { useState, useCallback } from "react";
import {
    Alert,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    ToastAndroid,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { deleteAddress, getAllAddresses, type Address } from "../services/addressService";

// Empty initial addresses - users will add their own
const INITIAL_ADDRESSES: Address[] = [];

const showToast = (message: string, color?: string) => {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("", message);
  }
};

type AddressesScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Addresses"
>;

export default function AddressesScreen({ navigation }: AddressesScreenProps) {
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Scale helpers based on base dimensions (440 x 956)
  const sw = (val: number) => val * (screenWidth / 440);
  const sh = (val: number) => val * (screenHeight / 956);

  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [loading, setLoading] = useState(true);

  // Load addresses from Firebase
  const loadAddresses = useCallback(async () => {
    try {
      setLoading(true);
      const loadedAddresses = await getAllAddresses();
      setAddresses(loadedAddresses);
    } catch (error) {
      console.error("Failed to load addresses:", error);
      showToast("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load addresses when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadAddresses();
    }, [loadAddresses]),
  );

  const handleDelete = async (id: string) => {
    try {
      const success = await deleteAddress(id);
      if (success) {
        setAddresses((prev) => prev.filter((addr) => addr.id !== id));
        showToast("Address deleted successfully");
      } else {
        showToast("Failed to delete address");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showToast("Failed to delete address");
    }
  };

  const handleEdit = (address: Address) => {
    navigation.navigate("EditAddress", { address });
  };

  const handleAddNew = () => {
    navigation.navigate("EditAddress");
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#121212" : "#F8FAFC" },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            height: sh(65.08),
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#2A2A2A" : "#E5E7EB",
            paddingHorizontal: sw(15.99),
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backButton,
            {
              width: sw(35.98),
              height: sw(35.98),
              borderRadius: sw(35.98) / 2,
              backgroundColor: isDark ? "#2A2A2A" : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.backArrow,
              {
                fontSize: sw(18),
                color: isDark ? "#FFFFFF" : "#111827",
              },
            ]}
          >
            ←
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text
          style={[
            styles.headerTitle,
            {
              fontSize: sw(20),
              color: isDark ? "#FFFFFF" : "#111827",
            },
          ]}
        >
          Addresses
        </Text>
      </View>

      {/* Address List */}
      {loading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: isDark ? "#D1D5DB" : "#6A7282",
            }}
          >
            Loading addresses...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: sw(15.99),
            paddingVertical: sh(16),
          }}
          showsVerticalScrollIndicator={false}
        >
          {addresses.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: sh(100),
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: isDark ? "#9CA3AF" : "#6A7282",
                  marginBottom: 20,
                }}
              >
                No addresses saved yet
              </Text>
            </View>
          ) : (
            <>
              {addresses.map((address, index) => (
                <View key={address.id}>
                  <AddressCard
                    address={address}
                    isDark={isDark}
                    sw={sw}
                    sh={sh}
                    onEdit={() => handleEdit(address)}
                    onDelete={() => handleDelete(address.id)}
                  />
                  {index < addresses.length - 1 && (
                    <View style={{ height: sh(15.99) }} />
                  )}
                </View>
              ))}
            </>
          )}

          <View style={{ height: sh(15.99) }} />

          {/* Add New Address Button */}
          <TouchableOpacity
            onPress={handleAddNew}
            style={[
              styles.addNewButton,
              {
                height: sh(58.18),
                borderRadius: sw(16),
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
              },
            ]}
          >
            <Text
              style={[
                styles.addNewIcon,
                { fontSize: sw(20), color: isDark ? "#D1D5DB" : "#99A1AF" },
              ]}
            >
              +
            </Text>
            <View style={{ width: sw(8) }} />
            <Text
              style={[
                styles.addNewText,
                { fontSize: sw(16), color: isDark ? "#D1D5DB" : "#99A1AF" },
              ]}
            >
              Add New Address
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

interface AddressCardProps {
  address: Address;
  isDark: boolean;
  sw: (val: number) => number;
  sh: (val: number) => number;
  onEdit: () => void;
  onDelete: () => void;
}

function AddressCard({
  address,
  isDark,
  sw,
  sh,
  onEdit,
  onDelete,
}: AddressCardProps) {
  const { isDefault } = address;

  return (
    <View
      style={[
        styles.card,
        {
          minHeight: sh(221.12),
          borderRadius: sw(16),
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDefault ? "#D4AF37" : isDark ? "#2A2A2A" : "#F3F4F6",
          shadowColor: isDefault ? "#D4AF37" : "#000000",
          shadowOpacity: isDefault ? 0.2 : 0.1,
          shadowRadius: isDefault ? 1 : 3,
          shadowOffset: { width: 0, height: 1 },
          elevation: isDefault ? 4 : 2,
        },
      ]}
    >
      {/* Content Row */}
      <View style={[styles.cardContent, { left: sw(21.1), top: sh(21.1) }]}>
        {/* Location Icon Circle */}
        <View
          style={[
            styles.iconCircle,
            {
              width: sw(39.99),
              height: sw(39.99),
              borderRadius: sw(39.99) / 2,
              backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
            },
          ]}
        >
          <Text
            style={{
              fontSize: sw(20),
              color: isDark ? "#D1D5DB" : "#6A7282",
            }}
          >
            📍
          </Text>
        </View>

        <View style={{ width: sw(15.99) }} />

        {/* Address Details */}
        <View style={styles.addressDetails}>
          <Text
            style={[
              styles.addressTitle,
              {
                fontSize: sw(18),
                color: isDark ? "#FFFFFF" : "#111827",
              },
            ]}
          >
            {address.title}
          </Text>

          <View style={{ height: sh(3.99) }} />

          <Text
            style={[
              styles.addressText,
              {
                fontSize: sw(14),
                color: isDark ? "#D1D5DB" : "#4A5565",
              },
            ]}
          >
            {address.name}
          </Text>

          <View style={{ height: sh(3.99) }} />

          <Text
            style={[
              styles.addressText,
              {
                fontSize: sw(14),
                color: isDark ? "#D1D5DB" : "#4A5565",
              },
            ]}
          >
            {address.street}
          </Text>

          <View style={{ height: sh(3.99) }} />

          <Text
            style={[
              styles.addressText,
              {
                fontSize: sw(14),
                color: isDark ? "#D1D5DB" : "#4A5565",
              },
            ]}
          >
            {address.city}
          </Text>

          <View style={{ height: sh(3.99) }} />

          <Text
            style={[
              styles.addressText,
              {
                fontSize: sw(14),
                color: isDark ? "#D1D5DB" : "#99A1AF",
              },
            ]}
          >
            {address.phone}
          </Text>

          <View style={{ height: sh(15.99) }} />

          {/* Action Buttons */}
          <View style={styles.buttonsRow}>
            {/* Edit Button */}
            <TouchableOpacity
              onPress={onEdit}
              style={[
                styles.editButton,
                {
                  width: sw(65.08),
                  height: sh(31.99),
                  backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                  borderColor: isDark ? "#404040" : "rgba(0,0,0,0.1)",
                },
              ]}
            >
              <Text
                style={{
                  fontSize: sw(13),
                  color: isDark ? "#FFFFFF" : "#0A0A0A",
                }}
              >
                ✏️
              </Text>
              <View style={{ width: sw(4) }} />
              <Text
                style={[
                  styles.buttonText,
                  {
                    fontSize: sw(12),
                    color: isDark ? "#FFFFFF" : "#0A0A0A",
                  },
                ]}
              >
                Edit
              </Text>
            </TouchableOpacity>

            {/* Delete Button (only for non-default) */}
            {!isDefault && (
              <>
                <View style={{ width: sw(11.99) }} />
                <TouchableOpacity
                  onPress={onDelete}
                  style={[
                    styles.deleteButton,
                    {
                      width: sw(77.1),
                      height: sh(31.99),
                    },
                  ]}
                >
                  <Text style={{ fontSize: sw(13), color: "#FB2C36" }}>🗑️</Text>
                  <View style={{ width: sw(4) }} />
                  <Text
                    style={[
                      styles.buttonText,
                      { fontSize: sw(12), color: "#FB2C36" },
                    ]}
                  >
                    Delete
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>

      {/* DEFAULT Badge */}
      {isDefault && (
        <View
          style={[
            styles.defaultBadge,
            {
              width: sw(69.22),
              height: sh(22.97),
            },
          ]}
        >
          <Text style={[styles.defaultBadgeText, { fontSize: sw(10) }]}>
            DEFAULT
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.1,
  },
  backButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  backArrow: {
    fontWeight: "600",
  },
  headerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 28,
  },
  card: {
    borderWidth: 1.1,
    overflow: "hidden",
  },
  cardContent: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "flex-start",
    // Ensures the card stretches to fit content
    right: 0,
    bottom: 0,
    paddingBottom: 20,
    paddingRight: 16,
  },
  iconCircle: {
    justifyContent: "center",
    alignItems: "center",
  },
  addressDetails: {
    flexShrink: 1,
  },
  addressTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
  },
  addressText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
  },
  buttonsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.1,
    borderRadius: 1000,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 1000,
  },
  buttonText: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  defaultBadge: {
    position: "absolute",
    right: 0,
    top: 1.1,
    backgroundColor: "#D4AF37",
    borderBottomLeftRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultBadgeText: {
    fontFamily: "Inter",
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  addNewButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.1,
  },
  addNewIcon: {
    fontWeight: "400",
  },
  addNewText: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
});
