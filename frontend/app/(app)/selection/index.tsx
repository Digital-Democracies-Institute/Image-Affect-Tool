// dependencies
import { View, ScrollView, ImageSourcePropType } from "react-native";
import { useState } from "react";
import { styles } from './style';

// components
import Header from "@/components/Header/Header";
import ImageCard from "@/components/ImageCard/ImageCard";

export default function SelectionScreen() {

    const imageSource: ImageSourcePropType = require('@/assets/images/image.png');

    // Fake Cards (TEMPORARY)
    let fakeCard = {
      task_id: 1, 
      image_filename: imageSource,
    }
    
    const [images, setImages] = useState([fakeCard]);
    const [selected, setSelected] = useState([0]);



    return (
        <>
            <Header />
            <View>
            <ScrollView>
                <View style={styles.scrollview}>
                { images.length > 0 ? 
                    images.map((item, index) => (
                    <View key={index}>
                        <ImageCard imagePhoto={item.image_filename} index={index} setSelect={setSelected} select={selected} />
                    </View>              
                    )) :
                    <></>
                }
                </View>        
            </ScrollView>
            </View>
        </>        
    );
}