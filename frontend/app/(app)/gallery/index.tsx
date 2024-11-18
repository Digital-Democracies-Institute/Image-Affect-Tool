import { Text, View, ScrollView, TouchableOpacity } from 'react-native';
import axios from 'axios';
import { useEffect } from 'react';
import React from 'react';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
import { styles } from './styles';
import Upload from '@/components/Upload/Upload';
import Card from '@/components/Card/Card';
import Header from '@/components/Header/Header';
import { ImageSourcePropType } from 'react-native';

export default function GalleryScreen() {

  const imageSource: ImageSourcePropType = require('@/assets/images/image.png');

  // Fake Cards (TEMPORARY)
  let fakeCard = {
    task_id: 1, 
    username: '', 
    video_filename: imageSource,
    status: '',
    created_at: 'Jun 15, 2024',
    completed_at: '',
    duration: '',
    number_of_images: '',
    video_length: '',
  }


  const [history, setHistory] = React.useState<object[]>([]);
  const { token } = useSelector(selectAuth);

  const addCard = () => {
    fakeCard["task_id"] = fakeCard["task_id"] + 1
    setHistory([
      ...history, 
      fakeCard
    ]);
  }
  useEffect(() => {
    //axios request here
    //setHistory(res.data);
  }, []);

  return (
    <>
    <Header />
    <View style={history.length > 0 ? styles.historyContainer : styles.emptyContainer}>
      <ScrollView>
        <View style={[styles.scrollview, history.length == 0 ? styles.upload : {}]}>
          <Upload />
          { history.length > 0 ? 
            history.map((item, index) => (
              <View key={index}>
                <Card imagePhoto={item.video_filename} date={item.created_at} />
              </View>              
            )) :
              <></>
          }
        </View>        
      </ScrollView>
    </View>
    <TouchableOpacity style={{marginBottom: 40}} onPress={addCard}>
        <Text style={{color: 'white', fontSize: 18, textAlign: 'center'}}>Add Card</Text>
    </TouchableOpacity>
    </>    
  );
}