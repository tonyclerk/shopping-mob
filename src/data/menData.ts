import { Product } from "../types/product";

export const categories = [
  {
    name: "All",
    image: {
      uri: "https://i.pinimg.com/originals/b5/5a/fa/b55afa5abbd05b3263b9639c200da19c.jpg",
    },
  },
  {
    name: "Shirts",
    image: {
      uri: "https://www.urbanofashion.com/cdn/shop/files/SHIRTS_1.jpg?v=1762254267",
    },
  },
  {
    name: "T-shirts",
    image: {
      uri: "https://images.meesho.com/images/products/513573381/vyjby_512.webp?width=360&height=360",
    },
  },
  {
    name: "Pants",
    image: {
      uri: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_300,h_300/global/634420/61/mod01/fnd/IND/fmt/png/PUMATECH-Men's-Weather-Protect-Track-Pants",
    },
  },
  {
    name: "Outerwear",
    image: {
      uri: "https://m.media-amazon.com/images/I/41uiB3flz2L.jpg",
    },
  },
  {
    name: "Jeans",
    image: {
      uri: "https://m.media-amazon.com/images/I/613mxk2u8cL.jpg",
    },
  },
  {
    name: "Shoes",
    image: {
      uri: "https://cultstore.com/cdn/shop/files/704453_1.jpg?crop=region&crop_height=4612&crop_left=19&crop_top=0&crop_width=3419&v=1753269129&width=3459&height=4672",
    },
  },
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
  },
];
