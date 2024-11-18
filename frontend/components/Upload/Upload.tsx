import { View, TouchableOpacity, Text } from 'react-native';
import { ImageSourcePropType } from 'react-native/types';
import { styles } from './styles';
import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

export default function Upload() {
    const [image, setImage] = useState<string | null>(null);

    const handlePress = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            aspect: [4, 3],
            quality: 1,
        });

        console.log(result);
        
        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    }
    return (
        <View>
            <TouchableOpacity onPress={handlePress} style={styles.uploadContainer}>
                <FontAwesomeIcon icon={faUpload} style={styles.uploadIcon} size={36}/>
            </TouchableOpacity>
            <Text style={styles.uploadHeader}>
                Upload a new screen recording
            </Text> 
        </View>
    );
}