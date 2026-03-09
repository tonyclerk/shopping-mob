import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "./firebase";
import { auth } from "./firebase";

export const addToCart = async (product: any) => {
  const user = auth.currentUser;
  const quantityToAdd = Math.max(1, Number(product?.quantity ?? 1));
  const productId = String(product?.id ?? product?.productId ?? "");

  if (!user) {
    throw new Error("User not logged in");
  }
  if (!productId) {
    throw new Error("Product id is required to add to cart");
  }

  const cartRef = collection(db, "users", user.uid, "cart");
  const q = query(cartRef, where("productId", "==", productId));
  const snapshot = await getDocs(q);
  const incomingSellerId = String(product?.sellerId ?? "").trim();

  if (!snapshot.empty) {
    const existing = snapshot.docs[0];
    const currentQty = existing.data().quantity || 1;
    const updatePayload: Record<string, unknown> = {
      quantity: currentQty + quantityToAdd,
    };

    if (incomingSellerId) {
      updatePayload.sellerId = incomingSellerId;
    }

    await updateDoc(doc(db, "users", user.uid, "cart", existing.id), updatePayload);
  } else {
    await addDoc(cartRef, {
      productId,
      sellerId: incomingSellerId,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: quantityToAdd,
    });
  }
};

export const getCartItems = async () => {
  const user = auth.currentUser;

  if (!user) return [];

  const cartRef = collection(db, "users", user.uid, "cart");
  const snapshot = await getDocs(cartRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};
