import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    inputContainer: {
      flex: 2,
      justifyContent: 'flex-end',
      rowGap: 30,
    },
    errorText: {
      textAlign: 'center',
      color: "#FF3B30",
      fontSize: 20,
      fontFamily: 'Roboto',
      marginTop: 20,
    },
    linkContainer: {
      marginTop: 50,
      flexDirection: 'row',
      justifyContent: 'space-between'
    },
    link: {
      color: 'white',
      fontSize: 20,
      fontFamily: 'Roboto',
      textDecorationLine: 'underline',
    },
    buttonContainer: {
      flex: 1,
      justifyContent: 'flex-end'
    }
  });