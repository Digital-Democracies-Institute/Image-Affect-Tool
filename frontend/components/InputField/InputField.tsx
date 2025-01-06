import { Text, View, TextInput, TouchableOpacity, Alert } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { styles } from "./styles";
import { StyleProp, TextStyle, ViewStyle} from 'react-native';

interface InputFieldProps {
    inputFieldName: string;
    inputState: string;
    setInputState: (newState: string) => void;
    signupInfo?: string;
    largeInputField?: boolean;
    style?: StyleProp<ViewStyle>;
    headerStyle?: StyleProp<TextStyle>;
}

export default function InputField({ inputFieldName, inputState, setInputState, signupInfo, largeInputField, style, headerStyle}: InputFieldProps) {
    const toggleModal = () => {
        Alert.alert('Requirements', signupInfo, [
            {text: 'Okay'},
        ]);
    }
    return (
        <View style={[styles.inputContainer, style]}>
            <View style={styles.headerContainer}>
                <Text style={[styles.inputText, headerStyle]}>{inputFieldName}</Text>
                { signupInfo ? 
                    <TouchableOpacity onPress={toggleModal}>
                        <FontAwesomeIcon size={22} color='gray' icon={faCircleInfo}/> 
                    </TouchableOpacity>                    
                    : <></>}
            </View>            
            <View style={largeInputField ? styles.largeInputWrapper : styles.inputWrapper}>
                <TextInput
                    style={largeInputField ? styles.largeInputBox : styles.inputBox}
                    value={inputState}
                    multiline={largeInputField ? true : false}
                    numberOfLines={largeInputField ? 4 : 1}
                    onChangeText={setInputState}
                    secureTextEntry={inputFieldName === 'Password' ? true : false}
                />
            </View>
        </View>    
    );
}