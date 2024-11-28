import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    pillContainer: {
        width: Dimensions.get('window').width * .19,
        height: Dimensions.get('window').width * .09,
        borderRadius: 8,
        justifyContent: 'center',
        transform: [
            { translateX: -Dimensions.get('window').width * .095 }, // Offset by half the width
            { translateY: -Dimensions.get('window').width * .02 }, // Offset by half the height
          ],
    },
    pillText: {
        color: 'black',
        fontFamily: 'RobotoBold',
        fontSize: 13,
        textAlign: 'center'
    },
});