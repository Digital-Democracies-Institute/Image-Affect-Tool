import { View, Text, TouchableOpacity } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faArrowTurnDown } from '@fortawesome/free-solid-svg-icons';

interface SubHeader { 
    title: string;
    onPress: () => void;
};

export default function SubHeader({ title, onPress}: SubHeader) {
    return (
        <View style={{paddingVertical: 10, justifyContent: 'space-between', flexDirection: 'row', width: '100%', borderBottomColor: 'white', borderBottomWidth: 1}}>
            <Text style={{fontSize: 26, fontFamily: 'RobotoBold', color: 'white'}}>
                {title}
            </Text>
            <TouchableOpacity style={{justifyContent: 'center'}} onPress={onPress}>
                <FontAwesomeIcon icon={faArrowTurnDown} color={'white'} size={24} style={{ transform: [ { rotateZ: "90deg" }]}} />
            </TouchableOpacity>
        </View>
    );
}