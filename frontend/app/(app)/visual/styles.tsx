import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      rowGap: 10,
      marginHorizontal: 20,      
    },
    headerContainer: {
        paddingVertical: 10,
        borderBottomWidth: 2,
        borderBottomColor: 'white',
    },
    header: {
      fontSize: 28,
      color: "white",
      fontFamily: 'RobotoBold',
    },
    optionContainer: {
        flex: 1,
        flexDirection: 'column',
    },
});