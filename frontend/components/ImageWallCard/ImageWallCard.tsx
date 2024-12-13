import { View, Image, ImageSourcePropType }from 'react-native';
import { styles } from './styles';

interface ImageWallCard {
    imagePhoto: ImageSourcePropType;
    index: number;
}

export default function ImageWallCard({ imagePhoto, index }: ImageWallCard) {

    return (
            <View style={styles.ImageContainer} key={index}>
                <Image source={{ uri: imagePhoto }} style={styles.cardContainer}/>
            </View>
    );
};