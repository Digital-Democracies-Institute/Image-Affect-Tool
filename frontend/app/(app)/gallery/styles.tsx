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
      columnGap: 4,
      rowGap: 30,
    },
    upload: {
      marginTop: Dimensions.get('window').height / 3,
    },
    text: {
      fontSize: 25,
      fontFamily: 'Roboto',
      color: 'white',
      marginBottom: 50
    },
    linkContainer: {
        marginTop: 50,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
    },
    link: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Roboto',
        textDecorationLine: 'underline',
    },
    buttonContainer: {
        paddingTop: 100,
    }
});