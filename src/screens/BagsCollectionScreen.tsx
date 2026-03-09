import React from "react";
import CategoryCollectionScreen from "./CategoryCollectionScreen";
import { categories } from "../data/bagsData";

const BagsCollectionScreen = ({ navigation }: any) => {
  return (
    <CategoryCollectionScreen
      navigation={navigation}
      title="Bags Collection"
      categories={categories}
      categoryKeywords={["bags", "bag", "handbag", "handbags"]}
      emptyMessage="No bags products available yet."
    />
  );
};

export default BagsCollectionScreen;
