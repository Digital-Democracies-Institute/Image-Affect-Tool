// dependencies
import { View, SafeAreaView, ScrollView } from 'react-native'
import { useState, useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { selectAuth } from '@/features/authentication/authSlice';
import { styles } from './styles';

import config from '../../../config';
import { axiosConfig } from '../../../utils/axios-config';

// components
import Header from '@/components/Header/Header';
import SubHeader from '@/components/SubHeader/SubHeader';
import ImageWallCard from '@/components/ImageWallCard/ImageWallCard';

export default function imageWallScreen() {

    const { task_id } = useLocalSearchParams();

    const [wallImages, setWallImages] = useState([]);

    const { token } = useSelector(selectAuth);

    useEffect(() => {
        const getWallImages = async () => {
            try {
                const res = await axios.get(`${config.apiBaseUrl}/image_affect/api/images-wall/${task_id}/`, {
                    ...axiosConfig,
                    headers: {
                        ...axiosConfig.headers,
                        'Authorization': `Token ${token}`
                    }
                });
                setWallImages(res.data.images);
                console.log(res.data);
            } catch (e) {
                console.error(e);
            }
        };
        getWallImages();
    }, [])

    const navigateBack = () => {
        router.back();
    }

    return (
        <>
            <Header />  
            <SubHeader title={'Image Wall'} onPress={navigateBack}/>
            <SafeAreaView style={styles.ImagesContainer}>
            <ScrollView>
                <View style={styles.scrollview}>
                { wallImages.length > 0 ? 
                    wallImages.map((item: any, index) => (
                    <View key={index}>
                        <ImageWallCard imagePhoto={item} index={index} />
                    </View>              
                    )) :
                    <></>
                }
                </View>        
            </ScrollView>
            </SafeAreaView>
        </>
    );
}