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
    checkIcon: {
        color: '#B3B3B3',
    },
});