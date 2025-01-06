import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    itemContainer: {
        paddingHorizontal: 10,
        paddingVertical: 15,
        rowGap: 5,
    },
    iconContainer: {

        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    pressedText: {
        color: 'white'
    },
    unpressedText: {
    },
    touchableContainer: {
        borderRadius: 10,
    },
    title: {
        fontFamily: 'Roboto',
        fontSize: 16,
    },
    subtitle: {
        fontFamily: 'Roboto',
        fontSize: 14,
        color: 'gray',
    },
    pressed: {
        color: 'white !important',
        backgroundColor: 'black !important',
    }
});