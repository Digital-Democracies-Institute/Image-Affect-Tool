import { Dimensions, StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  sav: {
    flex: 1,
  },
  scrollview: {
    height: Dimensions.get("screen").height * 1.73,
    justifyContent: "space-between",
    alignItems: "center",
  },
  container: {
    flex: 1,
    alignItems: "center",
  },
  header: {
    fontSize: 37,
    color: "white",
    fontFamily: "RobotoMono",
    fontWeight: 700,
  },
  landing: {
    fontSize: 24,
    color: "white",
    fontFamily: "Roboto",
    fontWeight: 200,
    justifyContent: "space-between",
    paddingVertical: 50,
    paddingHorizontal: 30,
  },
  text: {
    fontSize: 24,
    fontWeight: 400,
    fontFamily: "RobotoMono",
    color: "white",
    paddingHorizontal: 30,
    textAlign: "center",
  },
  image: {
    width: 24,
    height: 24,
    marginTop: 50,
  },
});
