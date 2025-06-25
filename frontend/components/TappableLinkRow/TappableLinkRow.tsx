import React from "react";
import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";

interface TappableLinkRowProps {
  title: string;
  onPress: () => void;
}

const TappableLinkRow: React.FC<TappableLinkRowProps> = ({
  title,
  onPress,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.container, { backgroundColor: colors.card }]}
    >
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <FontAwesome name="chevron-right" size={16} color={colors.secondary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  title: {
    fontSize: 17,
  },
});

export default TappableLinkRow;
