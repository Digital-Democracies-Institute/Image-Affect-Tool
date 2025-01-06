import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    cardContainer: {
        height: Dimensions.get('window').width * .32,
        width: Dimensions.get('window').width * .32,        
        justifyContent: 'center',
        alignItems: 'center'
    },
    ImageContainer: {
        position: 'relative',
    },
    checkIconContainer: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        backgroundColor: '#D1B6F8',
        borderRadius: 5, padding: 5
    },
    checkIcon: {
        color: '#B3B3B3',
    },
});