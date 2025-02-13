import { StyleSheet, Dimensions } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    imageContainer: {
        flex: 1,
        // justifyContent: 'center',
        // alignItems: 'center',
        paddingBottom: 20,
        marginHorizontal: 20,
        borderBottomColor: 'white',
        borderBottomWidth: 1,        
    },
    image: {
        flex: 1,
        objectFit: 'contain',
        position: 'relative',
        opacity: 1,
    },
    wheelContainer: {
        flex: 3,
        justifyContent: 'center',
    },
    leftArrow: {
        justifyContent: 'flex-start'
    },
    rightArrow: {
        justifyContent: 'flex-end'
    }
});