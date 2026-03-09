import React from "react";
import CategoryCollectionScreen from "./CategoryCollectionScreen";
import { categories } from "../data/eyewearData";

const EyewearCollectionScreen = ({ navigation }: any) => {
  return (
    <CategoryCollectionScreen
      navigation={navigation}
      title="Eyewear Collection"
      categories={categories}
      categoryKeywords={["eyewear", "glasses", "sunglasses"]}
      emptyMessage="No eyewear products available yet."
    />
  );
};

export default EyewearCollectionScreen;
