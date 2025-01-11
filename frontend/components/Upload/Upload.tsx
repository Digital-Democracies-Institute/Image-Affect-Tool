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
            // Add this to get the actual file
            allowsEditing: true,
        });
    
        if (result.canceled) {
            return;
        }
    
        const form = new FormData();
        const fileUri = result.assets[0].uri;
        // Ensure we have a filename
        const filename = fileUri.split('/').pop() || 'video.mp4';
    
        // Create a file object
        const file = {
            uri: fileUri,
            type: 'video/mp4',
            name: filename,
        };
    
        // Append as a blob
        form.append('video', file);
    
        try {
            setIsLoading(true);
            const res = await axios.post(`${config.apiBaseUrl}/instagram_scroll/api/upload/`, form, {
                ...axiosConfig,
                headers: {
                    ...axiosConfig.headers,
                    'Authorization': `Token ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'multipart/form-data',
                },
                transformRequest: (data, headers) => {
                    return data; // Prevent axios from trying to transform FormData
                },
                onUploadProgress: (progressEvent) => {
                    const progress = (progressEvent.loaded / progressEvent.total) * 100;
                    setUploadProgress(progress);
                },
            });
            setTimeout(() => {
                getProgress();
            }, 1000);
        } catch(e) {
            console.error(e);
            setIsLoading(false); // reset loading state on error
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