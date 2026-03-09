import React from "react";
import CategoryCollectionScreen from "./CategoryCollectionScreen";
import { categories } from "../data/shoesData";

const ShoesCollectionScreen = ({ navigation }: any) => {
  return (
    <CategoryCollectionScreen
      navigation={navigation}
      title="Shoes Collection"
      categories={categories}
      categoryKeywords={["shoes", "shoe", "footwear"]}
      emptyMessage="No shoes products available yet."
    />
  );
};

export default ShoesCollectionScreen;
