import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    scrollview: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 2,
        rowGap: 2,
      },
    cardContainer: {
      height: Dimensions.get('window').width * .16,
      width: Dimensions.get('window').width * .155,        
      justifyContent: 'center',
      alignItems: 'center'
    },
    ImageContainer: {
        position: 'relative',
    },
});