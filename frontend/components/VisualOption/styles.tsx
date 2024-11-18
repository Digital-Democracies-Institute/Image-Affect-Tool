import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        columnGap: 10,
        padding: 12,
        borderRadius: 10,
    },
    textContainer: {
        flex: 1,
        flexDirection: 'column',
        rowGap: 10,
    },
    title: {
        fontFamily: 'Roboto',
        fontSize: 18,
        color: 'white',
    },
    description: {
        color: 'gray',
        fontSize: 16,
        fontFamily: 'Roboto'
    }
});