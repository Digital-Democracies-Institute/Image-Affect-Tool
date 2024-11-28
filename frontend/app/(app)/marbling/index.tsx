import { View, SafeAreaView, TouchableOpacity, Text, ScrollView, Image, Dimensions } from 'react-native';
import SubHeader from '@/components/SubHeader/SubHeader';
import Header from '@/components/Header/Header';
import Marble from '@/components/Marble/Marble';
import { ImageSourcePropType } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
import { styles } from './styles';
import { useState } from 'react';
import { router } from 'expo-router';

export default function MarblingScreen() {

    const imageSource: ImageSourcePropType = require('@/assets/images/test.png');    

    const[currImage, setCurrImage] = useState(imageSource);
    const[imageModal, setImageModal] = useState(false);

    let marble = {
        image: imageSource,
        date: "Jun 15, 2024",
        task_id: 0
    };

  const [history, setHistory] = React.useState<object[]>([marble]);
  const { token } = useSelector(selectAuth);

  const addCard = () => {
    marble["task_id"] = marble["task_id"] + 1
    setHistory([
      ...history, 
      marble
    ]);
  }

  const handlePress = (image: ImageSourcePropType) => {
    setCurrImage(image);
    setImageModal(!imageModal);
  }

  const handleFocus = () => {
      setImageModal(!imageModal);
  }

  const navigateToVisual = () => {
      router.back();
  }

    return (
        <View style={{position: 'relative'}}>
            <Header />
            <SafeAreaView style={{}}>
                <View style={{marginHorizontal: 20}}>
                    <SubHeader title={"Affective Landscape"} onPress={navigateToVisual} />                
                </View>                
                <ScrollView>
                    <View style={[styles.scrollview, history.length == 0 ? styles.upload : {}]}>
                    { history.length > 0 ? 
                        history.map((item, index) => (
                        <TouchableOpacity key={index} onPress={() => handlePress(item.image)}>
                            <Marble image={item.image} date={item.date}/>
                        </TouchableOpacity>              
                        )) :
                        <></>
                    }
                    </View>        
                </ScrollView>
                <TouchableOpacity style={{marginBottom: 40}} onPress={addCard}>
                    <Text style={{color: 'white', fontSize: 18, textAlign: 'center'}}>Add Card</Text>
                </TouchableOpacity>
            </SafeAreaView>
            { imageModal ? 
                <>
                <TouchableOpacity onPress={handleFocus} style={styles.focus}/>
                <Image source={currImage} style={{alignSelf: 'center', opacity: 1, zIndex: 5, position: 'absolute', marginTop: Dimensions.get('window').height / 3}}/>
                </>                
                :
                <></>
            }
        </View>
    );
}