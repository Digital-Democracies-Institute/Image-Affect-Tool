import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
    },
    profile: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        rowGap: 40,
    },
    header: {
        fontFamily: 'Roboto',
        fontSize: 45,
        color: 'white',
    },
    buttonContainer: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
        rowGap: 35,

    },
    resetButton: {
        borderColor: 'white',
        borderWidth: 2,
        borderRadius: 20,
        width: 331,
        height: 72,
        justifyContent: 'center',
    },
    logoutButton: {

    },
    text: {
        color: 'white',
        textAlign: 'center',
        fontSize: 29,
        fontFamily: 'RobotoBold',
    },
    filler: {
        flex: 1
    }
});