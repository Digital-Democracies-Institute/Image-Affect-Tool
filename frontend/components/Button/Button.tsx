import { Text, TouchableOpacity } from "react-native";
import { styles } from "./styles";

interface ButtonProps {
    buttonName: string;
    handlePress: () => void;
    customColor?: string;
}

export default function Button({ buttonName, handlePress, customColor }: ButtonProps) {
    return (
        <TouchableOpacity onPress={handlePress} style={[styles.buttonShape, customColor ? {backgroundColor: customColor} : {} ]}>
            <Text style={styles.buttonText}>
                {buttonName}
            </Text>
        </TouchableOpacity>        
    );
}