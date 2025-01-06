import { StyleProp, Text, TouchableOpacity, ViewStyle } from "react-native";
import { styles } from "./styles";

interface ButtonProps {
    buttonName: string;
    handlePress: () => void;
    customColor?: string;
    style ?: ViewStyle;
}

export default function Button({ buttonName, handlePress, customColor, style}: ButtonProps) {
    return (
        <TouchableOpacity onPress={handlePress} style={[styles.buttonShape, style, customColor ? {backgroundColor: customColor} : {} ]}>
            <Text style={styles.buttonText}>
                {buttonName}
            </Text>
        </TouchableOpacity>        
    );
}