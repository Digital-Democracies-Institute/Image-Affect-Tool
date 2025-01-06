import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: 30,
    },
    header: {
      fontSize: 26,
      fontFamily: 'RobotoBold',
      color: 'white',
      marginBottom: 50
    },
    textContainer: {
        rowGap: 60
    },
    text: {
        fontSize: 22,
        fontFamily: 'Roboto',
        color: 'white',
        lineHeight: 45,
    },
    linkContainer: {
        width: '100%',
        marginBottom: 50,
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    link: {
        color: 'white',
        fontSize: 22,
        fontFamily: 'Roboto',
        textDecorationLine: 'underline',
    },
    buttonContainer: {
        paddingTop: 100,
    }
});