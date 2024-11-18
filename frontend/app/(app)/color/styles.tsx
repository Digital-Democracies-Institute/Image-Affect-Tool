import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
    },
    header: {
        fontFamily: 'Roboto',
        fontSize: 35,
        color: 'white',
        marginBottom: 80,
        marginTop: 20,
        textAlign: 'center',
    },
    colorRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    colorList: {
        flex: 1,
        flexDirection: 'column',
        marginHorizontal: 50,
        rowGap: 20,
    },
    emotion: {
        color: 'white',
        fontFamily: 'RobotoMono',
        fontSize: 27
    },
    circle: {
        width: 35,
        height: 35,
        borderRadius: 100,
    }
});