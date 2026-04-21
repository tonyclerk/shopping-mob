import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
} from "firebase/firestore";
import { auth, db } from "./firebase";

type PlaceOrderInput = {
  subtotal?: number;
  shippingCost?: number;
  tax?: number;
  total?: number;
};

export const placeOrder = async (pricing: PlaceOrderInput = {}) => {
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

  const calculatedSubtotal = items.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
    0,
  );
  const subtotal = Number(pricing.subtotal ?? calculatedSubtotal);
  const shippingCost = Number(pricing.shippingCost ?? 0);
  const tax = Number(pricing.tax ?? 0);
  const total = Number(pricing.total ?? subtotal + shippingCost + tax);
  const orderNumber = `#LX-${Date.now().toString().slice(-6)}`;

  const ordersRef = collection(db, "users", user.uid, "orders");

  const orderRef = await addDoc(ordersRef, {
    items,
    orderNumber,
    subtotal,
    shippingCost,
    tax,
    total,
    status: "placed",
    createdAt: new Date(),
  });

  // Clear cart after order
  for (const item of cartSnapshot.docs) {
    await deleteDoc(doc(db, "users", user.uid, "cart", item.id));
  }

  return {
    id: orderRef.id,
    orderNumber,
  };
};

type SubmitReturnOrExchangeInput = {
  type: "exchange" | "return";
  items: any[];
  reason: string;
  orderId: string;
  order?: any;
};

export const submitReturnOrExchange = async (
  input: SubmitReturnOrExchangeInput,
) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const { type, items, reason, orderId, order } = input;
  const disputeId = `DSP-${Date.now().toString().slice(-6)}`;

  const disputeData = {
    disputeId,
    type: "product issue",
    orderId,
    userId: user.uid,
    items,
    reason,
    action: type,
    status: "pending",
    createdAt: new Date(),
    metadata: {
      orderNumber: order?.orderNumber || "N/A",
      totalItems: items.length,
      totalValue: items.reduce(
        (sum: number, item: any) =>
          sum + (item.price || 0) * (item.quantity || 1),
        0,
      ),
    },
  };

  // Add to root-level disputes collection
  const rootDispute = await addDoc(collection(db, "disputes"), disputeData);

  // Also add to user's nested disputes collection
  await addDoc(collection(db, "users", user.uid, "disputes"), disputeData);

  return {
    id: rootDispute.id,
    disputeId,
    action: type,
    itemCount: items.length,
    status: "pending",
  };
};
