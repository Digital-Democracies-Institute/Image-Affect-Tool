import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  deleteButton: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 15,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  trashIcon: {
    color: "#FF6B6B",
  },
});
