import { View, ScrollView, ImageSourcePropType, TouchableOpacity, Dimensions, Text} from "react-native";
import Header from '@/components/Header/Header';
import { useState } from "react";
import { styles } from './styles';
import ImageCard from "@/components/ImageCard/ImageCard";
import axios from 'axios';
import SubHeader from '@/components/SubHeader/SubHeader';
import { router } from "expo-router";
import ImageWallScreen from "@/components/imageWall";


export default function ImageContainerScreen() {

    const imageSource: ImageSourcePropType = require('@/assets/images/image.png');

    // Fake Cards (TEMPORARY)
    let fakeCard = {
      task_id: 1, 
      image_filename: imageSource,
      date: "Jun 11, 2024"
    }
    
    const [history, setHistory] = useState([fakeCard, fakeCard, fakeCard, fakeCard, fakeCard, fakeCard, fakeCard, fakeCard, fakeCard]);

    const onPress = () => {
        router.back();
    }

    return (
        <>
            <Header />
            <SubHeader title={'Image Wall'} onPress={onPress}/>
            <ScrollView style={{marginTop: 20}}>
                <View style={styles.scrollview}>
                { history.length > 0 ? 
                        history.map((item, index) => (
                        <TouchableOpacity key={index} onPress={() => {}} style={{flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
                            <View style={{ width: Dimensions.get('window').width * .32, height: Dimensions.get('window').height * .15 }}>
                                <ImageWallScreen />
                            </View>
                            <View style={{ marginVertical: 20, borderRadius: 5, backgroundColor: '#333333' }}>
                                <Text style={{ padding: 10, color: 'white', textAlign: 'center', fontFamily: 'Roboto', fontSize: 15}}>{item.date}</Text>
                            </View>                            
                        </TouchableOpacity>              
                        )) :
                        <></>
                }
                </View>
            </ScrollView>
        </> 
    );
}