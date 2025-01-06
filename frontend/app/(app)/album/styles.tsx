import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    scrollview: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 4,
        rowGap: 4,
      },
    ImagesContainer: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
    },
    extraButtonStyle: {
        height: 50, 
        marginVertical: 10
    }
});