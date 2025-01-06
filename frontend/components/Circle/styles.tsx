import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    circle: {
        borderRadius: 150,
        borderWidth: 1,
        borderColor: 'white',
        width: Dimensions.get('window').width * .6,
        height: Dimensions.get('window').width * .6,
        justifyContent: 'center',
        alignSelf: 'center',
        alignItems: 'center',
        zIndex: 1,

    }, 
    plusCenter: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 28,
    }
});