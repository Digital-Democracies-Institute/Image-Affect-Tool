import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    pillContainer: {
        width: Dimensions.get('window').width * .2,
        height: Dimensions.get('window').width * .06,
    },
    pillText: {
        color: 'black',
        fontFamily: 'Roboto',
        fontSize: 17,
        textAlign: 'center'
    },
    box: {
        backgroundColor: '#61dafb',
        width: 80,
        height: 80,
        borderRadius: 4,
      },
});