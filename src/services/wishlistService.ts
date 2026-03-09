import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { auth, db } from "./firebase";

type WishlistProductInput = {
  id?: string;
  productId?: string;
  title: string;
  price: number;
  image?: string;
  category?: string;
};

const getWishlistRef = (uid: string) => collection(db, "users", uid, "wishlist");

export const addToWishlist = async (product: WishlistProductInput) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const productId = String(product.id ?? product.productId ?? "").trim();
  if (!productId) throw new Error("Product id is required to add to wishlist");

  const wishlistRef = getWishlistRef(user.uid);
  const existingQuery = query(wishlistRef, where("productId", "==", productId));
  const existingSnapshot = await getDocs(existingQuery);

  if (!existingSnapshot.empty) {
    return { added: false };
  }

  await addDoc(wishlistRef, {
    productId,
    title: String(product.title ?? ""),
    price: Number(product.price ?? 0),
    image: product.image == null ? "" : String(product.image),
    category: product.category == null ? "" : String(product.category),
    createdAt: serverTimestamp(),
  });

  return { added: true };
};

export const getWishlistItems = async () => {
  const user = auth.currentUser;
  if (!user) return [];

  const snapshot = await getDocs(getWishlistRef(user.uid));
  return snapshot.docs.map((snapshotDoc) => ({
    id: snapshotDoc.id,
    ...snapshotDoc.data(),
  }));
};

export const removeWishlistItem = async (wishlistDocId: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  await deleteDoc(doc(db, "users", user.uid, "wishlist", wishlistDocId));
};

export const removeWishlistByProductId = async (productId: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const wishlistRef = getWishlistRef(user.uid);
  const existingQuery = query(
    wishlistRef,
    where("productId", "==", String(productId).trim()),
  );
  const existingSnapshot = await getDocs(existingQuery);

  await Promise.all(
    existingSnapshot.docs.map((snapshotDoc) =>
      deleteDoc(doc(db, "users", user.uid, "wishlist", snapshotDoc.id)),
    ),
  );
};

export const isWishlisted = async (productId: string) => {
  const user = auth.currentUser;
  if (!user) return false;

  const wishlistRef = getWishlistRef(user.uid);
  const existingQuery = query(
    wishlistRef,
    where("productId", "==", String(productId).trim()),
  );
  const existingSnapshot = await getDocs(existingQuery);
  return !existingSnapshot.empty;
};
