import { View, Image, Text } from 'react-native';
import { ImageSourcePropType } from 'react-native/types';
import { styles } from './styles';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
interface Card {
    imagePhoto?: ImageSourcePropType;
    date?: string;
}

export default function Card({ imagePhoto, date }: Card) {
    return (
        <View>
            <View style={styles.ImageContainer}>
                <Image source={{ uri: imagePhoto }} style={styles.cardContainer}/>
                <View style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center'}}>
                    <FontAwesomeIcon icon={faPlay} style={styles.playIcon} size={36}/>
                </View>
            </View>            
            <View style={styles.cardHeader}>
                <Text style={styles.cardHeaderText}>
                    {new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </Text>                
            </View>
        </View>
    );
}