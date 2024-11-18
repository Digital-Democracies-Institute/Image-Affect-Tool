import { StyleSheet, Dimensions } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    imageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 20,
        marginHorizontal: 20,
        borderBottomColor: 'white',
        borderBottomWidth: 1,        
    },
    image: {
        flex: 1,
        objectFit: 'contain',
    },
    wheelContainer: {
        flex: 3,
        justifyContent: 'center',
    },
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