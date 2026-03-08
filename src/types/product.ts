export type Product = {
  title: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  image: any;
  colors: string[];
  hasSale?: boolean;
};