import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        alignItems: 'center', 
        marginHorizontal: 25
    },
    text: {
        fontSize: 23,
        fontFamily: 'Roboto',
        color: 'white',
        textAlign: 'center'
    },
    contentContainer: {
        flex: 1, 
        flexDirection: 'column', 
        justifyContent: 'center', 
        rowGap: 60
    },
    circleContainer: {
        position: 'relative'
    },
    arrow: {
        position: 'absolute',
        top: 120,
        right: 170,
        zIndex: 3,
        transform:[ {rotateZ:"-40deg"}]
    },
    buttonContainer: {
        marginBottom: 50
    },
    underline: {
        textDecorationLine: 'underline'
    }
});