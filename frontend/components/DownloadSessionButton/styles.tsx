import { StyleSheet } from "react-native";

// Same round badge as the delete button, just to its left (top-right corner of the card)
export const styles = StyleSheet.create({
  downloadButton: {
    position: "absolute",
    top: 5,
    right: 34,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 15,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  downloadIcon: {
    color: "#FFFFFF",
  },
});
