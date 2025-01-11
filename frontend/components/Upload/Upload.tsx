import { View, TouchableOpacity, Text, Platform } from 'react-native';
import { styles } from './styles';
import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
//const formData = require('form-data');
import { router } from 'expo-router';
import { useState } from 'react';

import config from '../../config';
import { axiosConfig } from '../../utils/axios-config';


interface UploadProps {
    setIsLoading: (x: boolean) => void;
    setUploadProgress: (x: number) => void;
    getProgress: () => void;
  }
  
  export default function Upload({ setIsLoading, setUploadProgress, getProgress }: UploadProps) {
    const { token } = useSelector(selectAuth);
  
    const handlePress = async () => {
      // Launch image/video picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        aspect: [4, 3],
        quality: 1,
      });
  
      console.log('ImagePicker result:', result);
  
      if (result.canceled) {
        return;
      }
  
      // the data URI (base64) on web, or file URI on native
      const uri = result.assets[0].uri;
      const uriParts = uri.split('.');
      const fileType = uriParts[uriParts.length - 1] || 'mp4';
  
       // we'll build a FormData differently on web vs. native
        const formData = new FormData();

        if (Platform.OS === 'web') {
            // we have a data URI like "data:video/mp4;base64,AAAA..."
            // convert that base64 data URI -> Blob
            const response = await fetch(uri);
            const blob = await response.blob();

            // then wrap Blob in a File, providing name + type
            const file = new File([blob], 'video.mp4', { type: 'video/mp4' });
            formData.append('video', file);
        } else {
            // on native (iOS/Android), { uri, name, type } works
            const fileType = uri.split('.').pop() || 'mp4';
            formData.append('video', {
                uri,
                name: `video.${fileType}`,
                type: `video/${fileType}`,
            });
        }

  
      try {
        setIsLoading(true);
  
        const res = await axios.post(
          `${config.apiBaseUrl}/instagram_scroll/api/upload/`,
          formData,
          {
            ...axiosConfig,
            headers: {
              ...axiosConfig.headers,
              Authorization: `Token ${token}`,
              // Do NOT manually set 'Content-Type'; let Axios set the boundary
            },
            onUploadProgress: (progressEvent) => {
              const progress = (progressEvent.loaded / progressEvent.total) * 100;
              setUploadProgress(progress);
            },
          }
        );

        console.log('Upload success:', res.data);
        // If upload starts processing, poll or get progress
        setTimeout(() => {
          getProgress();
        }, 1000);
  
      } catch (e) {
        console.error('Upload error:', e);
        setIsLoading(false);
      }
    };
  
    return (
      <View>
        <TouchableOpacity onPress={handlePress} style={styles.uploadContainer}>
          <FontAwesomeIcon icon={faUpload} style={styles.uploadIcon} size={36} />
        </TouchableOpacity>
        <Text style={styles.uploadHeader}>Upload a new screen recording</Text>
      </View>
    );
  }