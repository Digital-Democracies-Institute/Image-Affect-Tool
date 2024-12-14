import { StyleSheet, Dimensions } from "react-native";

export const styles = StyleSheet.create({
    colorRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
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
    },
    pickerContainer: {
        alignSelf: 'center',
        width: 300,
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 5,
        },
        shadowOpacity: 0.34,
        shadowRadius: 6.27,
    
        elevation: 10,
      },
      panelStyle: {
        borderRadius: 2,
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    
        elevation: 5,
      },
      sliderStyle: {
        borderRadius: 20,
        marginTop: 20,
    
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    
        elevation: 5,
      },
      container: {
        flex: 1,
        justifyContent: 'center',
        alignContent: 'center',
      },
      swatchesContainer: {
        paddingTop: 20,
        marginTop: 20,
        borderTopWidth: 1,
        borderColor: '#bebdbe',
        alignItems: 'center',
        flexWrap: 'nowrap',
        gap: 10,
      },
      swatchStyle: {
        borderRadius: 20,
        height: 30,
        width: 30,
        margin: 0,
        marginBottom: 0,
        marginHorizontal: 0,
        marginVertical: 0,
      },
      modal: {
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
      },
      modalContainer: {
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center'
      }
});