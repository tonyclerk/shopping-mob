import React from "react";
import CategoryCollectionScreen from "./CategoryCollectionScreen";
import { categories } from "../data/watchesData";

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
