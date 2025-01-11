import { View, TouchableOpacity, Text } from 'react-native';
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

        console.log('ImagePicker result:', result);
    
        if (result.canceled) {
            return;
        }
    
        // Get file info
        const uri = result.assets[0].uri;
        const uriParts = uri.split('.');
        const fileType = uriParts[uriParts.length - 1];
    
        // Create FormData
        const formData = new FormData();
        
        // Append as a blob with the correct structure
        formData.append('video', {
            uri,
            name: `video.${fileType}`,
            type: `video/${fileType}`,
        } as any);  // TypeScript needs 'as any' here
    
        try {
            setIsLoading(true);
            const res = await axios.post(`${config.apiBaseUrl}/instagram_scroll/api/upload/`, formData, {
                ...axiosConfig,
                headers: {
                    ...axiosConfig.headers,
                    'Authorization': `Token ${token}`//,
                    //'Content-Type': 'multipart/form-data',
                },
                //transformRequest: [(data) => data],  // Prevent axios from transforming FormData
                onUploadProgress: (progressEvent) => {
                    const progress = (progressEvent.loaded / progressEvent.total) * 100;
                    setUploadProgress(progress);
                },
            });
            setTimeout(() => {
                getProgress();
            }, 1000);
        } catch(e) {
            console.error('Upload error:', e);
            setIsLoading(false);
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