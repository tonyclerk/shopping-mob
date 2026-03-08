import React from "react";
import { Pressable, Text, Image, StyleSheet, View } from "react-native";

type Props = {
  name: string;
  image: any;
  selected: boolean;
  onPress: () => void;
};

export const SubcategoryButton: React.FC<Props> = ({
  name,
  image,
  selected,
  onPress,
}) => {
  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={[styles.imageWrapper, selected && styles.selected]}>
        <Image source={image} style={styles.image} />
      </View>
      <Text style={[styles.text, selected && styles.selectedText]}>
        {name}
      </Text>
    </Pressable>
  );
};


const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginRight: 20,
  },
  imageWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: "hidden",
  },
  selected: {
    borderWidth: 2,
    borderColor: "#D4AF37",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  text: {
    marginTop: 6,
    fontSize: 12,
    color: "#4A5565",
  },
  selectedText: {
    color: "#D4AF37",
  },
});