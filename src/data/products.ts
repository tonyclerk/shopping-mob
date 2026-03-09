export type Product = {
  id: string;
  name: string;
  price: number;
  image: any;
  category: string;
};

export const products: Product[] = [
  {
    id: "1",
    name: "Luxury Gold Chronograph",
    price: 249,
    image: require("../assets/luxury_gold_chronograph.jpg"),
    category: "Watches",
  },
  {
    id: "2",
    name: "Golden Silk Evening Dress",
    price: 179,
    image: require("../assets/golden_silk_evening_dress.jpg"),
    category: "Women",
  },
  {
    id: "3",
    name: "Premium Leather Handbag",
    price: 229,
    image: require("../assets/product_handbag.jpg"),
    category: "Accessories",
  },
  {
    id: "4",
    name: "Tailored Trench Coat",
    price: 199,
    image: require("../assets/product_trench.jpg"),
    category: "Outerwear",
  },
];
