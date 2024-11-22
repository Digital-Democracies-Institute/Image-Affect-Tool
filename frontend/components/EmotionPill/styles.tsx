import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    pillContainer: {
        width: Dimensions.get('window').width * .21,
        height: Dimensions.get('window').width * .09,
        borderRadius: 8,
        justifyContent: 'center'
    },
    pillText: {
        color: 'black',
        fontFamily: 'RobotoBold',
        fontSize: 16,
        textAlign: 'center'
    },
    box: {
        backgroundColor: '#61dafb',
        width: 80,
        height: 80,
        borderRadius: 20,
      },
});