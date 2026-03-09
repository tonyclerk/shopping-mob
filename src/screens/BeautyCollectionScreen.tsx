import React from "react";
import CategoryCollectionScreen from "./CategoryCollectionScreen";
import { categories } from "../data/beautyData";

const BeautyCollectionScreen = ({ navigation }: any) => {
  return (
    <CategoryCollectionScreen
      navigation={navigation}
      title="Beauty Collection"
      categories={categories}
      categoryKeywords={["beauty", "cosmetics", "makeup", "skincare"]}
      emptyMessage="No beauty products available yet."
    />
  );
};

export default BeautyCollectionScreen;
