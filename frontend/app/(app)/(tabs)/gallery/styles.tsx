import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  historyContainer: {
    flex: 1,
    flexDirection: "row",
  },
  scrollview: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 4,
    rowGap: 30,
  },
  upload: {
    marginTop: Dimensions.get("window").height / 3,
  },
  text: {
    fontSize: 25,
    fontFamily: "Roboto",
    color: "white",
    marginBottom: 50,
  },
  linkContainer: {
    marginTop: 50,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  link: {
    color: "white",
    fontSize: 16,
    fontFamily: "Roboto",
    textDecorationLine: "underline",
  },
  buttonContainer: {
    paddingTop: 100,
  },
  focus: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
    opacity: 0.5,
    backgroundColor: "black",
    zIndex: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  uploadText: {
    color: "white",
    fontSize: 28,
    textAlign: "center",
    fontFamily: "Roboto",
    zIndex: 3,
  },
  notice: {
    width: "100%",
    paddingBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    fontFamily: "Roboto",
    color: "#bbbbbb",
  },
  bold: { fontWeight: "600", color: "#ffffff" },
});
