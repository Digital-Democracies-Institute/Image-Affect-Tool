import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    uploadContainer: {
        height: Dimensions.get('window').width * .32,
        width: Dimensions.get('window').width * .32,        
        backgroundColor: '#333333',
        justifyContent: 'center',
        alignItems: 'center'
    },
    uploadIcon: {
        color: '#B3B3B3',
        fontSize: 36,
    },
    uploadHeader: {
        fontSize: 12,
        fontFamily: 'Roboto',
        lineHeight: 14,
        color: 'white',
        width: Dimensions.get('window').width * .32,
        height: Dimensions.get('window').width * .08,
        textAlign: 'center',
        marginVertical: 2,
    },
});