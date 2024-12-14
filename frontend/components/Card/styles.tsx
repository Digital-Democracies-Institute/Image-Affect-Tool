import { autoBatchEnhancer } from "@reduxjs/toolkit";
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
    playIcon: {
        color: '#B3B3B3',
    },
    cardHeader: {
        backgroundColor: '#333333',
        paddingHorizontal: 11,
        paddingVertical: 6,
        width: Dimensions.get('window').width * .32,
        height: Dimensions.get('window').width * .08,
        borderBottomRightRadius: 6,
        borderBottomLeftRadius: 6,
    },
    cardHeaderText: {
        color: 'white',
        fontFamily: 'Roboto',
        textAlign: 'center',
        fontSize: 17,
    },
    iconContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center'
    }
});