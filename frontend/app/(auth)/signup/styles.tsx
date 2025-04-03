import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
    },
    inputContainer: {
      flex: 4,
      justifyContent: 'flex-end',
      width: 331,
      flexWrap: 'wrap',
    },
    textContainer: {
      color: 'white',
      marginTop: 20,
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    },
    linkContainer: {
      marginTop: 20,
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
      flex: 1,
      justifyContent: 'flex-end',
    },
    errorInactive: {
      opacity: 0,
    },
    errorActive: {      
      color: "#FF3B30",
      fontSize: 20,
      fontFamily: 'Roboto',
      textAlign: 'center',
      
    },
    errorContainer: {
      paddingBottom: 5,
    },
  });
