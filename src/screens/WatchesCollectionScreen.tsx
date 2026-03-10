import React from "react";
import { categories } from "../data/watchesData";
import CategoryCollectionScreen from "./CategoryCollectionScreen";

const WatchesCollectionScreen = ({ navigation }: any) => {
  return (
    <CategoryCollectionScreen
      navigation={navigation}
      title="Watches Collection"
      categories={categories}
      categoryKeywords={["watches", "watch"]}
      emptyMessage="No watch products available yet."
    />
  );
};

export default WatchesCollectionScreen;
