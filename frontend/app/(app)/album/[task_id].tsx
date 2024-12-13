import { View, ScrollView, ImageSourcePropType, SafeAreaView } from "react-native";
import Header from "@/components/Header/Header";
import { useState, useEffect } from "react";
import { styles } from './styles';
import ImageCard from "@/components/ImageCard/ImageCard";
import axios from 'axios';
import { useLocalSearchParams } from "expo-router";
import { useSelector, useDispatch } from 'react-redux';
import { setSessionImages, setSelectedImages } from '@/features/authentication/sessionSlice';
import { selectSession } from '@/features/authentication/sessionSlice';
import { selectAuth } from "@/features/authentication/authSlice";
import Button from "@/components/Button/Button";
import { useRouter } from "expo-router";

export default function PhotoAlbumScreen() {

    const router = useRouter();

    const { task_id } = useLocalSearchParams();

    const { token } = useSelector(selectAuth);

    const { sessionImages } = useSelector(selectSession);

    const dispatch = useDispatch();

    useEffect(() => {
        const getImages = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1/image_affect/api/images/${task_id}/`, { headers: { 'Authorization': `Token ${token}` }});
                dispatch(setSessionImages({sessionImages: res.data}));
                /* {"affects": [], 
                "affects_cache": null,
                 "created_at": "2024-12-06T14:50:33.645356Z", 
                 "id": 1,
                  "image_url": "https://image-affect.s3.ca-central-1.amazonaws.com/97045974-b904-4095-b3ee-b3e07cc0f92b-1",
                   "modified_at": "2024-12-06T14:50:33.645642Z"}
                */
            } catch (e) {
                console.error(e);
            }
        }        
        getImages();
    }, [])
    
    const [selected, setSelected] = useState(Array(sessionImages.length).fill(0));

    const handleEvaluate = () => {
        const selectedImagesSum = selected.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
        if (selectedImagesSum  == 0 ) {
            return;
        }
        const newSelectedImages: Array<object> = []
        selected.forEach((item, index) => {
            if (item === 1){
                newSelectedImages.push(sessionImages[index]);
            }
        });
        dispatch(setSelectedImages({selectedImages: newSelectedImages}));

        router.push(`/evaluate/${0}`);
    }

    return (
        <>
            <Header />
            <SafeAreaView style={styles.ImagesContainer}>
            <ScrollView>
                <View style={styles.scrollview}>
                { sessionImages.length > 0 ? 
                    sessionImages.map((item, index) => (
                    <View key={index}>
                        <ImageCard imagePhoto={item.image_url} index={index} setSelect={setSelected} select={selected} />
                    </View>              
                    )) :
                    <></>
                }
                </View>        
            </ScrollView>
            <Button buttonName="Evaluate" handlePress={handleEvaluate} style={{height: 50, marginVertical: 10}}/>            
            </SafeAreaView>
        </>        
    );
}