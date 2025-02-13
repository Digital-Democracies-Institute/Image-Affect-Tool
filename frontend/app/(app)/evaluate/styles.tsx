import { StyleSheet, Dimensions } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    imageContainer: {
        flex: 1,
        paddingBottom: 20,
        marginHorizontal: 20,
        borderBottomColor: 'white',
        borderBottomWidth: 1,
        minHeight: 400,  // ensuring container has height
        position: 'relative',  // added this
        overflow: 'hidden',    // added this
    },
    image: {
        flex: 1,
        objectFit: 'contain',
        width: '100%',        // added explicit width
        height: '100%',       // added explicit height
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