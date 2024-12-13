// dependencies
import { View, SafeAreaView, TouchableOpacity, Text, ScrollView, Image, Dimensions, ImageSourcePropType } from 'react-native';
import React from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
import { router } from 'expo-router';
import axios from 'axios';
import { styles } from './styles';

// components
import SubHeader from '@/components/SubHeader/SubHeader';
import Header from '@/components/Header/Header';
import Marble from '@/components/Marble/Marble';

export default function GumballSessionScreen() {

    // REMOVE THIS BLOCK when logic for Marbles images are integrated
    //// START OF BLOCK 
    const gumballSource: ImageSourcePropType = require('@/assets/images/gumballs.png');
    // temporary fake data
    let gumball = {
        date: "Jun 15, 2024",
        image_id: 0,
        gumballImage: gumballSource
    };
    //// END OF BLOCK 

    // initialize list to [] when endpoint created
    const [history, setHistory] = React.useState<object[]>([gumball, gumball, gumball, gumball]);
  
    // Uncomment block when endpoint created for marble session retrieval
    // Remove block above after you are done
    /*
    const { token } = useSelector(selectAuth);
    useEffect(()=> {
        const getGumballs = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1/instagram_scroll/PATH_HERE/`, { headers: { 'Authorization': `Token ${token}` }});
                setHistory(res.data);
            } catch (e) {
                console.error(e);
            }     
        }
        getGumballs(); 
    }, []);
    */

  const navigateToGumball = (image_id: ImageSourcePropType) => {
    router.push(`/gumball/${image_id}`);
  }

  const navigateToVisual = () => {
      router.back();
  }

    return (
        <View>
            <Header />
            <SafeAreaView>
                <View style={styles.subHeaderContainer}>
                    <SubHeader title={"Gumball"} onPress={navigateToVisual} />                
                </View>                
                <ScrollView>
                    <View style={styles.scrollview}>
                    { history.length > 0 ? 
                        history.map((item: any, index) => (
                        <TouchableOpacity key={index} onPress={() => navigateToGumball(item.image_id)}>
                            <Marble image={item.gumballImage} date={item.date}/>
                        </TouchableOpacity>              
                        )) :
                        <></>
                    }
                    </View>        
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}