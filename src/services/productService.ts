import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";

export const getProducts = async () => {
  const q = query(
    collection(db, "products"),
    where("status", "==", "live"),
  );
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((doc) => {
      const data = doc.data();
      const createdAt =
        typeof data.createdAt?.toMillis === "function"
          ? data.createdAt.toMillis()
          : 0;

      return {
        id: doc.id,
        ...data,
        createdAt,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
};

export type FirestoreProduct = {
  id: string;
  title: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  image: string;
  colors: string[];
  hasSale?: boolean;
  category?: string;
  subcategory?: string;
  gender?: string;
  department?: string;
  targetAudience?: string;
  sex?: string;
};

const toSafeProduct = (id: string, raw: Record<string, unknown>): FirestoreProduct => {
  const rawColors = raw.colors;
  const colors =
    Array.isArray(rawColors) && rawColors.every((value) => typeof value === "string")
      ? rawColors
      : [];

  return {
    id,
    title: String(raw.title ?? ""),
    rating: Number(raw.rating ?? 0),
    reviews: Number(raw.reviews ?? 0),
    price: Number(raw.price ?? 0),
    originalPrice:
      raw.originalPrice == null ? undefined : Number(raw.originalPrice),
    image: String(raw.image ?? ""),
    colors,
    hasSale: Boolean(raw.hasSale),
    category: raw.category == null ? undefined : String(raw.category),
    subcategory: raw.subcategory == null ? undefined : String(raw.subcategory),
    gender: raw.gender == null ? undefined : String(raw.gender),
    department: raw.department == null ? undefined : String(raw.department),
    targetAudience:
      raw.targetAudience == null ? undefined : String(raw.targetAudience),
    sex: raw.sex == null ? undefined : String(raw.sex),
  };
};

const isWomenValue = (value: unknown): boolean => {
  if (typeof value !== "string") {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return (
    normalized === "women" ||
    normalized === "woman" ||
    normalized === "female" ||
    normalized === "ladies" ||
    normalized === "womens"
  );
};

const isWomenProduct = (item: Record<string, unknown>): boolean => {
  return (
    isWomenValue(item.category) ||
    isWomenValue(item.gender) ||
    isWomenValue(item.department) ||
    isWomenValue(item.targetAudience) ||
    isWomenValue(item.sex)
  );
};

export const getWomenProducts = async (): Promise<FirestoreProduct[]> => {
  const productsRef = collection(db, "products");

  const [categorySnapshot, genderSnapshot] = await Promise.all([
    getDocs(
      query(
        productsRef,
        where("status", "==", "live"),
        where("category", "==", "Women"),
      ),
    ),
    getDocs(
      query(
        productsRef,
        where("status", "==", "live"),
        where("gender", "==", "Women"),
      ),
    ),
  ]);

  const mapById = new Map<string, FirestoreProduct>();

  categorySnapshot.docs.forEach((doc) => {
    mapById.set(doc.id, toSafeProduct(doc.id, doc.data() as Record<string, unknown>));
  });

  genderSnapshot.docs.forEach((doc) => {
    mapById.set(doc.id, toSafeProduct(doc.id, doc.data() as Record<string, unknown>));
  });

  if (mapById.size > 0) {
    return Array.from(mapById.values()).filter((item) =>
      isWomenProduct(item as unknown as Record<string, unknown>),
    );
  }

  const allProducts = await getProducts();

  return (allProducts as Record<string, unknown>[])
    .filter((item) => isWomenProduct(item))
    .map((item) => toSafeProduct(String(item.id ?? ""), item));
};
