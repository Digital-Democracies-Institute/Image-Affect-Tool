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
        rowGap: 20,        
    },
    image: {
        flex: 1,
        objectFit: 'contain',
    },
    gumballContainer: {
        flex: 2,
    },
    subHeaderContainer: {
        marginHorizontal: 20,
        marginBottom: 20,
    },
    imageData: {
        color: 'white',
        fontFamily: 'Roboto',
        fontSize: 18
    },
    mainContainer: {
        flex: 3
    },
    canvas: {
        flex: 1,
    },
});