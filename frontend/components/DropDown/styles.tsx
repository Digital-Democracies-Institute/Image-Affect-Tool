import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    dropDownContainer: {
        position: 'absolute',
        top: 80,
        left: 0,
        width: 280,
        backgroundColor: 'white',
        paddingVertical: 20,
        paddingHorizontal: 10,
        zIndex: 3,
        borderRadius: 5,
    },
    headerContainer: {
        rowGap: 5,
        paddingBottom: 10,
        paddingHorizontal: 10,
    },
    divider: {
        marginHorizontal: 10,
        borderBottomColor: 'gray',
        borderBottomWidth: StyleSheet.hairlineWidth,
        marginBottom: 10,
    },
    subheader: {
        fontFamily: 'Roboto',
        fontSize: 14,
        color: 'gray'
    },
    header: {
        fontFamily: 'RobotoBold',
        fontSize: 16,
    },
});