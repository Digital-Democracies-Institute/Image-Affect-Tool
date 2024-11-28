import { View, TouchableOpacity, Text } from 'react-native';
import { styles } from './styles';
import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
const formData = require('form-data');
import { router } from 'expo-router';
import { useState } from 'react';

interface Upload {
    setIsLoading: (x: boolean) => void;
    setUploadProgress: (x: number) => void;
    getProgress: () => void;
}

export default function Upload({setIsLoading, setUploadProgress, getProgress}: Upload) {

    const { token } = useSelector(selectAuth);

    const handlePress = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            aspect: [4, 3],
            quality: 1,
        });

        if (result.canceled) {
            return
        }

        const form = new formData();
        form.append('video', {
            uri: result.assets[0].uri,
            name: result.assets[0].fileName,
            type: result.assets[0].type
        });

        const headers = {
            Authorization: 'Token ' + token,
        };
        try { 
            setIsLoading(true); 
            const res: any = await axios.post('http://127.0.0.1:8000/instagram_scroll/api/upload/', form, {
                headers,
                onUploadProgress: (progressEvent) => {
                  const progress = (progressEvent.loaded / progressEvent.total) * 100;
                  setUploadProgress(progress);
                },
              });
            setTimeout(() => {
                getProgress();
            }, 1000);
            if (res) {
                console.log(res['message']);
            }
        } catch(e) {
            console.error(e);
        }
    }
    return (
        <View>
            <TouchableOpacity onPress={handlePress} style={styles.uploadContainer}>
                <FontAwesomeIcon icon={faUpload} style={styles.uploadIcon} size={36}/>
            </TouchableOpacity>
            <Text style={styles.uploadHeader}>
                Upload a new screen recording

            </Text> 
        </View>
    );
}