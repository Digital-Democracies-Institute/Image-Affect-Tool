import { View, Text, TouchableOpacity } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faArrowTurnDown } from '@fortawesome/free-solid-svg-icons';
import { styles } from './styles';

interface SubHeader { 
    title: string;
    onPress: () => void;
};

export default function SubHeader({ title, onPress}: SubHeader) {
    return (
        <View style={styles.subHeaderContainer}>
            <Text style={styles.title}>
                {title}
            </Text>
            <TouchableOpacity style={{justifyContent: 'center'}} onPress={onPress}>
                <FontAwesomeIcon icon={faArrowTurnDown} color={'white'} size={24} style={{ transform: [ { rotateZ: "90deg" }]}} />
            </TouchableOpacity>
        </View>
    );
}