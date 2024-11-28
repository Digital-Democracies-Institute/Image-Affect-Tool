import { Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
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
import { useState } from 'react';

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
  const { token, user_id } = useSelector(selectAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const addCard = () => {
    fakeCard["task_id"] = fakeCard["task_id"] + 1
    setHistory([
      ...history, 
      fakeCard
    ]);
  }

  const getProgress = async () => {
    try {
      const data = {
        username: user_id
      };
      const res = await axios.post(`http://127.0.0.1:8000/instagram_scroll/api/in_progress/`, data, { headers: { 'Authorization': `Token ${token}` }});
      console.log(res.data["result"].length);
      if (res.data["result"].length !== 0) {
        setTimeout(getProgress, 30000);
      } else {
        setIsLoading(false);
        setUploadProgress(0);
      }
    } catch (e) {
      console.log('here');
      console.error(e);
    }     
  };

  useEffect(() => {
    const getHistory = async() => {
      try {
      const res = await axios.get(`http://127.0.0.1:8000/instagram_scroll/api/history/`, { headers: { 'Authorization': `Token ${token}` }});
      console.log(res.data);
      } catch (e) {
        console.error(e);
      }    
    }
    getHistory();
  }, []);

  return (
    <>
    <Header />
    <View style={history.length > 0 ? styles.historyContainer : styles.emptyContainer}>
      <ScrollView>
        <View style={[styles.scrollview, history.length == 0 ? styles.upload : {}]}>
          <Upload setIsLoading={setIsLoading} setUploadProgress={setUploadProgress} getProgress={getProgress}/>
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
    {isLoading && (
        <View style={styles.focus}>
          <ActivityIndicator size="large" />
          {uploadProgress > 0 && (
            <Text>{`Uploading... ${uploadProgress.toFixed(2)}%`}</Text>
          )}</View>
    )}
    </>    
  );
}