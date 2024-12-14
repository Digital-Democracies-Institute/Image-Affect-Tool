import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    headerContainer: {
        position: 'relative',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 20,
        marginHorizontal: 20,
        zIndex: 2,
    },
    focus: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        opacity: 0.2,
        backgroundColor: 'black',
        zIndex: 2,
    },
    date: {
        color: 'white',
        fontFamily: 'Roboto',
        fontSize: 18
    },
    dateContainer: {
        flexDirection: 'row', 
        columnGap: 10
    }
});