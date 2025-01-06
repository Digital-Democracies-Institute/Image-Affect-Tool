import { View, ScrollView, Image } from "react-native";
import { styles } from './styles';

interface ImageWall {
    preview_images: string[];
}

export default function ImageWall({ preview_images }: ImageWall) {

    return (
        <View>
        <ScrollView>
            <View style={styles.scrollview}>
            { preview_images.length > 0 ? 
                preview_images.map((item, index) => (
                <View key={index}>
                    <View style={styles.ImageContainer}>
                        <Image source={{ uri: item }} style={styles.cardContainer}/>
                    </View>
                </View>              
                )) :
                <></>
            }
            </View>        
        </ScrollView>
        </View>
    );
}