// dependencies
import { View, ScrollView, ImageSourcePropType, TouchableOpacity, Dimensions, Text} from "react-native";
import { useState, useEffect } from "react";
import { styles } from './styles';
import axios from 'axios';
import { router } from "expo-router";
import { useSelector } from "react-redux";
import { selectAuth } from "@/features/authentication/authSlice";

// components
import Header from '@/components/Header/Header';
import SubHeader from '@/components/SubHeader/SubHeader';
import ImageWall from "@/components/imageWall";


export default function ImageContainerScreen() {

    const [history, setHistory] = useState([]);

    const { token } = useSelector(selectAuth);

    // current using scroll sessions for image wall sessions to get task_id
    // replace with correct endpoint when implemented
    useEffect(() => {
        const getImageWalls = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1/image_affect/api/scroll-sessions/`, { headers: { 'Authorization': `Token ${token}` }});
                console.log(res.data);
                setHistory(res.data);
            } catch (e) {

            }
        };
        getImageWalls();
    }, []);

    const navigateBack = () => {
        router.back();
    }

    const navigateToImageWall = (task_id: string) => {
        router.push(`/(app)/imageWall/${task_id}`)
    }

    return (
        <>
            <Header />
            <View style={styles.subHeaderContainer}>
                <SubHeader title={'Image Wall'} onPress={navigateBack}/>
            </View>            
            <ScrollView style={styles.scrollViewContainer}>
                <View style={styles.scrollview}>
                { history.length > 0 ? 
                        history.map((item: any, index) => (
                        <TouchableOpacity key={index} onPress={() => {navigateToImageWall(item.task_id)}} style={styles.touchContainer}>
                            <View style={styles.imageWallContainer}>
                                <ImageWall preview_images={item.preview_images} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={styles.text}>{new Date(item.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
                            </View>                            
                        </TouchableOpacity>              
                        )) :
                        <></>
                }
                </View>
            </ScrollView>
        </> 
    );
}