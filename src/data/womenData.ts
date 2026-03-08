import { Product } from "../types/product";

export const categories = [
  { name: "All", image: require("../assets/category_all.jpg") },
  { name: "Dresses", image: require("../assets/category_dresses.jpg") },
  { name: "Tops", image: require("../assets/category_tops.jpg") },
  { name: "Skirts", image: require("../assets/category_skirts.jpg") },
  { name: "Outerwear", image: require("../assets/category_outerwear.jpg") },
  { name: "Jeans", image: require("../assets/category_jeans.jpg") },
];

export const products: Product[] = [
  {
    title: "Golden Silk Evening Dress",
    rating: 4.9, 
    reviews: 124,
    price: 199,
    originalPrice: 250,
    hasSale: true,
    image: require("../assets/product_dress1.jpg"),
    colors: ["#D4AF37", "#C0C0C0", "#991B1B"],
  },
  {
    title: "London Beige Trench Coat",
    rating: 4.8,
    reviews: 124,
    price: 320,
    image: require("../assets/product_trench.jpg"),
    colors: ["#D2B48C", "#000000"],
  },
  {
    title: "Slim Fit Blue Jeans",
    rating: 4.6,
    reviews: 124,
    price: 85,
    image: require("../assets/product_jeans.jpg"),
    colors: ["#0000FF", "#1E3A8A", "#000000"],
  },
  {
    title: "Floral Summer",
    rating: 4.7,
    reviews: 124,
    price: 120,
    image: require("../assets/product_sundress.jpg"),
    colors: ["#FFC0CB", "#FFFFFF"],
  },
  {
    title: "Women's Business Blazer",
    rating: 4.8,
    reviews: 124,
    price: 150,
    image: require("../assets/product_blazer.jpg"),
    colors: ["#000000", "#FFFFFF"],
  }
];
