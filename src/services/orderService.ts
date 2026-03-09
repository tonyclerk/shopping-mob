import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
} from "firebase/firestore";
import { db, auth } from "./firebase";

export const placeOrder = async (shipping: any) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const cartRef = collection(db, "users", user.uid, "cart");
  const cartSnapshot = await getDocs(cartRef);

  const items = await Promise.all(
    cartSnapshot.docs.map(async (cartDoc) => {
      const raw = cartDoc.data() as Record<string, unknown>;
      const productId = String(raw.productId ?? "");
      const existingSellerId = String(raw.sellerId ?? "").trim();

      if (existingSellerId || !productId) {
        return {
          id: cartDoc.id,
          ...raw,
        };
      }

      let sellerId = "";
      try {
        const productRef = doc(db, "products", productId);
        const productSnap = await getDoc(productRef);
        if (productSnap.exists()) {
          sellerId = String(productSnap.data().sellerId ?? "").trim();
        }
      } catch (error) {
        console.log("Failed to resolve sellerId for order item:", error);
      }

      return {
        id: cartDoc.id,
        ...raw,
        sellerId,
      };
    }),
  );

  const total = items.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
    0
  );

  const ordersRef = collection(db, "users", user.uid, "orders");

  await addDoc(ordersRef, {
    items,
    total,
    status: "placed",
    createdAt: new Date(),
  });

  // Clear cart after order
  for (const item of cartSnapshot.docs) {
    await deleteDoc(doc(db, "users", user.uid, "cart", item.id));
  }
};
