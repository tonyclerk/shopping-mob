// Address Service - Using Firebase Firestore for persistence

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    updateDoc,
    where,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export interface Address {
  id: string;
  title: "Home" | "Office" | "Other"; // Address type
  name: string;
  phone: string;
  street: string;
  city: string;
  state?: string;
  postalCode?: string;
  isDefault: boolean;
}

/**
 * Get current user ID
 */
const getCurrentUserId = (): string | null => {
  return auth.currentUser?.uid || null;
};

/**
 * Get all saved addresses for the current user
 */
export const getAllAddresses = async (): Promise<Address[]> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) {
      console.warn("No authenticated user found");
      return [];
    }

    const addressesRef = collection(db, "users", userId, "addresses");
    const snapshot = await getDocs(addressesRef);

    const addresses: Address[] = [];
    snapshot.forEach((doc) => {
      addresses.push({
        id: doc.id,
        ...doc.data(),
      } as Address);
    });

    return addresses;
  } catch (error) {
    console.error("Failed to load addresses:", error);
    return [];
  }
};

/**
 * Get default address (if any)
 */
export const getDefaultAddress = async (): Promise<Address | null> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) return null;

    const addressesRef = collection(db, "users", userId, "addresses");
    const q = query(addressesRef, where("isDefault", "==", true));
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as Address;
  } catch (error) {
    console.error("Failed to get default address:", error);
    return null;
  }
};

/**
 * Save a new address
 * If it's the first address, automatically set as default
 */
export const saveAddress = async (
  address: Omit<Address, "id">,
): Promise<Address> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) {
      throw new Error("No authenticated user found");
    }

    // Get all existing addresses
    const existingAddresses = await getAllAddresses();

    // If first address, set as default
    const isFirstAddress = existingAddresses.length === 0;
    const addressToSave = {
      ...address,
      isDefault: isFirstAddress ? true : address.isDefault,
    };

    // If this is default, unset others as default
    if (addressToSave.isDefault) {
      for (const existingAddr of existingAddresses) {
        if (existingAddr.isDefault) {
          await updateDoc(
            doc(db, "users", userId, "addresses", existingAddr.id),
            { isDefault: false },
          );
        }
      }
    }

    // Add new address
    const addressesRef = collection(db, "users", userId, "addresses");
    const docRef = await addDoc(addressesRef, addressToSave);

    return {
      id: docRef.id,
      ...addressToSave,
    };
  } catch (error) {
    console.error("Failed to save address:", error);
    throw error;
  }
};

/**
 * Update an existing address
 */
export const updateAddress = async (
  id: string,
  updates: Partial<Omit<Address, "id">>,
): Promise<Address | null> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) return null;

    // If setting as default, unset others
    if (updates.isDefault) {
      const allAddresses = await getAllAddresses();
      for (const addr of allAddresses) {
        if (addr.id !== id && addr.isDefault) {
          await updateDoc(doc(db, "users", userId, "addresses", addr.id), {
            isDefault: false,
          });
        }
      }
    }

    const docRef = doc(db, "users", userId, "addresses", id);
    await updateDoc(docRef, updates);

    const updatedDoc = await getDocs(
      query(
        collection(db, "users", userId, "addresses"),
        where("__name__", "==", id),
      ),
    );
    if (updatedDoc.empty) return null;

    const updateddocSnap = updatedDoc.docs[0];
    return {
      id: updateddocSnap.id,
      ...updateddocSnap.data(),
    } as Address;
  } catch (error) {
    console.error("Failed to update address:", error);
    return null;
  }
};

/**
 * Delete an address
 */
export const deleteAddress = async (id: string): Promise<boolean> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) return false;

    const addressToDelete = await getAllAddresses().then((addrs) =>
      addrs.find((a) => a.id === id),
    );

    if (!addressToDelete) return false;

    await deleteDoc(doc(db, "users", userId, "addresses", id));

    // If deleted address was default, set the first one as default
    if (addressToDelete.isDefault) {
      const remainingAddresses = await getAllAddresses();
      if (remainingAddresses.length > 0) {
        await updateDoc(
          doc(db, "users", userId, "addresses", remainingAddresses[0].id),
          { isDefault: true },
        );
      }
    }

    return true;
  } catch (error) {
    console.error("Failed to delete address:", error);
    return false;
  }
};

/**
 * Clear all addresses for current user
 */
export const clearAllAddresses = async (): Promise<void> => {
  try {
    const userId = getCurrentUserId();
    if (!userId) return;

    const addressesRef = collection(db, "users", userId, "addresses");
    const snapshot = await getDocs(addressesRef);

    for (const docSnapshot of snapshot.docs) {
      await deleteDoc(docSnapshot.ref);
    }
  } catch (error) {
    console.error("Failed to clear addresses:", error);
  }
};
