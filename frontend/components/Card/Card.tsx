import { View, Image, Text } from 'react-native';
import { ImageSourcePropType } from 'react-native/types';
import { styles } from './styles';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import DeleteSessionButton from '@/components/DeleteSessionButton/DeleteSessionButton';

interface Card {
    imagePhoto?: string;
    date?: string;
    taskId?: string;
}

export default function Card({ imagePhoto, date, taskId }: Card) {
    // Format date safely with null check to avoid type error
    const formattedDate = date 
        ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : '';
        
    return (
        <View>
            <View style={styles.ImageContainer}>
                <Image source={{ uri: imagePhoto }} style={styles.cardContainer}/>
                <View style={styles.iconContainer}>
                    <FontAwesomeIcon icon={faPlay} style={styles.playIcon} size={36}/>
                </View>
                {taskId && <DeleteSessionButton taskId={taskId} />}
            </View>            
            <View style={styles.cardHeader}>
                <Text style={styles.cardHeaderText}>
                    {formattedDate}
                </Text>                
            </View>
        </View>
    );
}