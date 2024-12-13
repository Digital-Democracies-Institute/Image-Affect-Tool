import { Text, View, ScrollView, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import axios from 'axios';
import { useEffect } from 'react';
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectSession } from '@/features/authentication/sessionSlice';
import { setSession } from '@/features/authentication/sessionSlice';
import { selectAuth } from '@/features/authentication/authSlice';
import { styles } from './styles';
import Upload from '@/components/Upload/Upload';
import Card from '@/components/Card/Card';
import Header from '@/components/Header/Header';
import { ImageSourcePropType } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';

export default function GalleryScreen() {

  const imageSource: ImageSourcePropType = require('@/assets/images/image.png');

  const dispatch = useDispatch();

  const { session } = useSelector(selectSession);

  const [history, setHistory] = React.useState<object[]>([]);
  const { token, user_id } = useSelector(selectAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const selectTask = (index: number) => {
    const task_id = session[index].task_id;

    router.push(`/album/${task_id}`);
  }

  const getProgress = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1/instagram_scroll/api/in_progress/`, { headers: { 'Authorization': `Token ${token}` }});
      if (res.data.length !== 2) {
        setTimeout(getProgress, 30000);
      } else {
        setIsLoading(false);
        setUploadProgress(0);
      }
    } catch (e) {
      console.error(e);
    }     
  };

  useEffect(() => {
    const getSessions = async() => {
      try {
      const res = await axios.get(`http://127.0.0.1/image_affect/api/scroll-sessions/`, { headers: { 'Authorization': `Token ${token}` }});

      dispatch(setSession({ session: res.data }));

      } catch (e) {
        console.error(e);
      }    
    }
    getSessions();
  }, []);

  return (
    <>
    <Header />
    <SafeAreaView style={session.length > 0 ? styles.historyContainer : styles.emptyContainer}>
      <ScrollView>
        <View style={[styles.scrollview, session.length == 0 ? styles.upload : {}]}>
          <Upload setIsLoading={setIsLoading} setUploadProgress={setUploadProgress} getProgress={getProgress}/>
          { session.length > 0 ? 
            session.map((item, index) => (
              <TouchableOpacity key={index} onPress={() => selectTask(index)}>
                <Card imagePhoto={item.preview_images[0]} date={item.created_at} />
              </TouchableOpacity>
            )) :
              <></>
          }
        </View>        
      </ScrollView>
    </SafeAreaView>
    {isLoading && (
        <View style={styles.focus}>
          <ActivityIndicator size="large" />
          {uploadProgress > 0 && (
            <Text>{`Uploading... ${uploadProgress.toFixed(2)}%`}</Text>
          )}
        </View>
    )}
    </>    
  );
}