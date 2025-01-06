import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
  scrollview: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 4,
      rowGap: 4,
  },
  scrollViewContainer: {
    marginTop: 20
  },
  touchContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  imageWallContainer: {
    width: Dimensions.get('window').width * .32,
    height: Dimensions.get('window').height * .15 
  },
  textContainer: {
    marginVertical: 20, 
    borderRadius: 5,
    backgroundColor: '#333333'
  },
  text : { 
    padding: 10,
    color: 'white',
    textAlign: 'center',
    fontFamily: 'Roboto',
    fontSize: 15
  },
  subHeaderContainer: {
    marginHorizontal: 20
  }
});