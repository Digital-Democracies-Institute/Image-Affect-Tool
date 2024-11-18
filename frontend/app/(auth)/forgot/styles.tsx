import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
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