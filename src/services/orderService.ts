import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "./firebase";

export const placeOrder = async (shipping: any) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not logged in");

  const cartRef = collection(db, "users", user.uid, "cart");
  const cartSnapshot = await getDocs(cartRef);

  const items = cartSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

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