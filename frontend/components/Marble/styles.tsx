import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    circle: {
        borderRadius: 150,
        borderWidth: 1,
        borderColor: 'gray',
        width: Dimensions.get('window').width * .3,
        height: Dimensions.get('window').width * .3,
    }, 
    cardHeader: {
        backgroundColor: '#333333',
        paddingHorizontal: 11,
        paddingVertical: 6,
        width: Dimensions.get('window').width * .28,
        height: Dimensions.get('window').width * .08,
        borderRadius: 6
    },
    cardHeaderText: {
        color: 'white',
        fontFamily: 'Roboto',
        fontSize: 15,
    },
    marbleContainer: {
        marginVertical: 20,
        height: Dimensions.get('window').height /5,
        justifyContent: 'space-between',
        alignItems: 'center',
    }
});