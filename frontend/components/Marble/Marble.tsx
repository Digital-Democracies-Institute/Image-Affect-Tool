import { View, Text, Image, TouchableOpacity, Dimensions} from 'react-native'
import { styles } from './styles';
import { ImageSourcePropType } from 'react-native';

interface Marble {
    image?: ImageSourcePropType;
    date: string;
}

export default function Marble({ date, image }: Marble) {

    return (
        <View style={styles.marbleContainer}>
            <Image source={image} style={styles.circle}/>
            <View style={styles.cardHeader}>
                <Text style={styles.cardHeaderText}>
                    {date}
                </Text>                
            </View>
        </View>
    );
}