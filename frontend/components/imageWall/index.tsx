import { View, ScrollView, ImageSourcePropType, Image } from "react-native";
import { useState } from "react";
import { styles } from './styles';
import ImageCard from "@/components/ImageCard/ImageCard";
import axios from "axios";
import { router } from "expo-router";


export default function ImageWallScreen() {

    const imageSource: ImageSourcePropType = require('@/assets/images/image.png');

    // Fake Cards (TEMPORARY)
    let fakeCard = {
      task_id: 1, 
      image_filename: imageSource,
    }
    
    const [images, setImages] = useState([fakeCard, fakeCard, fakeCard, fakeCard, fakeCard, fakeCard]);
    const [selected, setSelected] = useState([0]);

    const onPress = () => {
        router.back();
    }

    return (
        <View>
        <ScrollView>
            <View style={styles.scrollview}>
            { images.length > 0 ? 
                images.map((item, index) => (
                <View key={index}>
                    <View style={styles.ImageContainer}>
                        <Image source={item.image_filename} style={styles.cardContainer}/>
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