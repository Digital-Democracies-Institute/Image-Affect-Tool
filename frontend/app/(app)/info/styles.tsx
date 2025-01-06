import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      rowGap: 40,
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
    text: {
        fontSize: 18,
        fontWeight: 400,
        fontFamily: 'RobotoMono',
        color: "white",
    },
});