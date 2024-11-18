import { View, Text, TouchableHighlight } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { styles } from './styles';
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { useState } from 'react';
import { router } from 'expo-router';

interface VisualOptions {
    title: string;
    description: string;
}

export default function VisualOptions({ title, description } : VisualOptions) {
    const [pressed, setPressed] = useState(false);

    const handlePress = () => {
        setPressed(!pressed);
    }

    return (
        <TouchableHighlight 
        onPressIn={handlePress}
        onPressOut={handlePress}
        onPress={() => {}} underlayColor='#2c2c2c' style={{borderRadius: 20}}
        >
        <View style={styles.optionRow}>
            <FontAwesomeIcon icon={faStar} color={'white'} size={22}/>
            <View style={styles.textContainer}>
                <Text style={styles.title}>
                    {title}
                </Text>
                <Text style={[styles.description, pressed ? { color: 'white'} : {}] }>
                    {description}
                </Text>
            </View>
        </View>
        </TouchableHighlight>
    );
}