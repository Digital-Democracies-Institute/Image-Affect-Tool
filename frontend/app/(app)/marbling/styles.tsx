import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
      },
      historyContainer: {
        flex: 1,
        flexDirection: 'row',
      },
      scrollview: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 17,
        rowGap: 30,
      },
      focus: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        opacity: 0.5,
        backgroundColor: 'black',
        zIndex: 2,
    },
    subHeaderContainer: {
      marginHorizontal: 20,
    },
    modalView: {
      alignSelf: 'center', 
      opacity: 1,
      zIndex: 5,
      position: 'absolute',
      marginTop: Dimensions.get('window').height / 3
    }
});