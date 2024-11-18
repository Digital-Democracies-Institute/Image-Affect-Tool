import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row',
        columnGap: 10,
    },
    inputContainer: {
        alignItems: 'flex-start',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 61,
        width: 331,
        borderRadius: 55,
        paddingLeft: 10,
        backgroundColor: '#A9A9A9',
    },
    largeInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 100,
        width: 331,
        borderRadius: 35,
        paddingLeft: 10,
        backgroundColor: '#A9A9A9', 
    },
    inputText: {
        color: 'white',
        fontSize: 22,
        marginBottom: 20,
        fontFamily: 'Roboto',
    },
    inputBox: {
        height: 40,
        width: 300,
        paddingLeft: 10,
        backgroundColor: '#A9A9A9',
        fontSize: 18,
    },
    largeInputBox: {
        height: 100,
        width: 311,
        paddingLeft: 10,
        paddingTop: 10,
        backgroundColor: '#A9A9A9',   
        borderRadius: 20,
        fontSize: 18,
    }
});