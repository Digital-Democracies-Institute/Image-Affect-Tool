// depedencies
import { setSessionImages } from '@/features/authentication/sessionSlice';
import { selectSession } from '@/features/authentication/sessionSlice';
import { selectAuth } from "@/features/authentication/authSlice";
import { View, ScrollView, SafeAreaView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSelector, useDispatch } from 'react-redux';
import { useState, useEffect } from "react";
import { styles } from './styles';
import axios from 'axios';

import config from '../../../config';
import { axiosConfig } from '../../../utils/axios-config';

// components
import ImageCard from "@/components/ImageCard/ImageCard";
import Header from "@/components/Header/Header";

export default function AlbumScreen() {

    const router = useRouter();

    const { task_id } = useLocalSearchParams();

    const { token } = useSelector(selectAuth);

    const { sessionImages } = useSelector(selectSession);

    const dispatch = useDispatch();

    const [selected, setSelected] = useState(Array(sessionImages.length).fill(0));

    useEffect(() => {
        const getImages = async () => {
            try {
                const res = await axios.get(`${config.apiBaseUrl}/image_affect/api/images/${task_id}/`, {
                    ...axiosConfig,
                    headers: {
                        ...axiosConfig.headers,
                        'Authorization': `Token ${token}`
                    }
                });
                dispatch(setSessionImages({sessionImages: res.data}));
                /* {"affects": [], 
                "affects_cache": null,
                 "created_at": "2024-12-06T14:50:33.645356Z", 
                 "id": 1,
                  "image_url": "https://image-affect.s3.ca-central-1.amazonaws.com/97045974-b904-4095-b3ee-b3e07cc0f92b-1",
                   "modified_at": "2024-12-06T14:50:33.645642Z"}
                */
               const data = res.data;
               let selected: any = []
                
               // sets the array for what images have already been evaluated
               // and displays check mark
               data.forEach((element: any) => {
                   if (element.affects.length > 0) {
                       selected.push(1);
                   } else {
                       selected.push(0);
                   }
               });
               setSelected(selected);

            } catch (e) {
                console.error(e);
            }
        }        
        getImages();
    }, [])

    return (
        <>
            <Header date={sessionImages.length > 0 ? sessionImages[0].created_at : ""}/>
            <SafeAreaView style={styles.ImagesContainer}>
            <ScrollView>
                <View style={styles.scrollview}>
                { sessionImages.length > 0 ? 
                    sessionImages.map((item: any, index) => (
                    <View key={index}>
                        <ImageCard imagePhoto={item.image_url} index={index} select={selected} />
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