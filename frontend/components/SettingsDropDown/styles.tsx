import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    dropDownContainer: {
        position: 'absolute',
        top: 80,
        right: 0,
        width: 200,
        backgroundColor: 'white',
        paddingHorizontal: 10,
        borderRadius: 5,
        zIndex: 3
    },
    titleContainer: {
        paddingVertical: 20,
        paddingHorizontal: 6,
    },
    text: {
        fontSize: 16,
        fontFamily: 'Roboto',
    }
});