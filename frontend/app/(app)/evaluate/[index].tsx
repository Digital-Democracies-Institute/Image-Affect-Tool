// dependencies
import { selectSession, setAffect } from "@/features/authentication/sessionSlice";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { View, Image, Dimensions, TouchableOpacity } from 'react-native';
import { selectAuth } from "@/features/authentication/authSlice";
import { useLocalSearchParams, router } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from 'react';
import { styles } from "./styles";
import axios from "axios";
import config from '../../../config';

// components
import EmotionPill from "@/components/EmotionPill/EmotionPill";
import Circle from "@/components/Circle/Circle";
import Header from "@/components/Header/Header";
import { ScrollView } from 'react-native';

export default function EvaluateScreen() {

  const dispatch = useDispatch();

  const { index } = useLocalSearchParams();

  const { token } = useSelector(selectAuth);

  const { sessionImages } = useSelector(selectSession);
  
  const currImage = sessionImages[index];

  const affects: any = currImage.affects;

  const x0 = Dimensions.get('window').width / 2;
  const y0 = Dimensions.get('window').height *  .269;
  const r = 150;

  const [emotions, setEmotions] = useState([]);
  const [currAffects, setcurrAffects] = useState([]);
    
  var affectList = ['Hopeful', 'Happy', 'Fearful', 'Bored', 'Sad', 'Disgusted', 'Angry', 'Interested']
  var granularAffects = [
      [
        // Hopeful
        'Merry',
        'Glad',
        'Optimistic',
        'Trusting',
        'Eager',
        'Confident',
        'Inspired',
        'Assured',
        'Determined',
        'Passionate',
      ],
      [
        //Happy
        'Content',
        'Pleased',
        'Cheerful',
        'Serene',
        'Upbeat',
        'Joyful',
        'Blissful',
        'Jubilant',
        'Thrilled',
        'Ecstatic',
      ],
      [
        //Fear
        'Apprehensive',
        'Hesitant',
        'Uncomfortable',
        'Uneasy',
        'Nervous',
        'Anxious',
        'Worried',
        'Distressed',
        'Scared',
        'Horrified',
        'Terrorized',
      ],
      [
        //boredom
        'Inattentive',
        'Indifferent',
        'Dissatisfied',
        'Grumpy',
        'Apathetic',
        'Frustrated',
        'Tired',
        'Detached',
        'Alienated',
        'Disillusioned',
      ],
      [
        //sadness
        'Low',
        'Glum',
        'Troubled',
        'Lonely',
        'Morose',
        'Heavy-hearted',
        'Hurting',
        'Depressed',
        'Dejected',
        'Heartbroken',
      ],
      [
        //disgust
        'Squeamish',
        'Grossed Out',
        'Disgruntled',
        'Fed Up',
        'Sick',
        'Scandalized',
        'Contemptuous',
        'Repulsed',
        'Apalled',
        'Loathing',
      ],
      [
        //anger
        'Irritated',
        'Displeased',
        'Annoyed',
        'Exasperated',
        'Aggravated',
        'Indignant',
        'Outraged',
        'Irate',
        'Furious',
        'Enraged',
      ],
      [
        // interested
        'Aware',
        'Stirred',
        'Moved',
        'Enticed',
        'Attracted',
        'Fascinated',
        'Keen',
        'Captivated',
        'Absorbed',
        'Obsessed',
      ],
    ]

  useEffect(() => {
    if (emotions.length  > 0) {
      return;
    }
    for (let i = 1; i < 9; i++) {
      const x = x0 + ((r + 10) * Math.cos(2 * Math.PI * (i / 8))); 
      const y = y0 + ((r + 10) * Math.sin(2 * Math.PI * (i / 8)));

      if (affects.length > i && Object.keys(affects[i]).length > 0) {
        currAffects.push(affects[i - 1]);

        setcurrAffects([...currAffects]);

        emotions.push(
          <EmotionPill r={r} x0={x0} y0={y0} index={i - 1} word={affectList[i - 1]} x={affects[i - 1].x} y={affects[i - 1].y} granularAffects={granularAffects[i - 1]} currAffects={currAffects} setcurrAffects={setcurrAffects}/>
        );
        setEmotions([...emotions]);
      } else {
        const currAffectData = {
          "emotion": affectList[i - 1],
          "percentage": 0,
          "x": x,
          "y": y
        }
        currAffects.push(currAffectData);

        setcurrAffects([...currAffects]);

        emotions.push(
          <EmotionPill r={r} x0={x0} y0={y0} index={i - 1} word={affectList[i - 1]} x={x} y={y} granularAffects={granularAffects[i - 1]} currAffects={currAffects} setcurrAffects={setcurrAffects}/>
        );
        setEmotions([...emotions]);
      }      
    }
  }, []);

  const goBackward = async () => {
    try {
      const data = {
        "affects": currAffects
      };
      // const res = await axios.post(`http://127.0.0.1/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      const res = await axios.post(`${config.apiBaseUrl}/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      console.log(res.data);
      dispatch(setAffect({ "index": index, "affects": currAffects}));

      if ( parseInt(index) - 1 < 0 ) {
        return;
      } else {
        router.replace(`/evaluate/${parseInt(index) - 1}`);
      }

    } catch (e) {

    }
  }

  const goForward = async () => {
    try {
      const data = {
        "affects": currAffects
      };
      // const res = await axios.post(`http://127.0.0.1/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      // console.log(res.data);
      const res = await axios.post(`${config.apiBaseUrl}/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      console.log(res.data);

      dispatch(setAffect({ "index": index, "affects": currAffects}));

      if ( parseInt(index) + 1 >= sessionImages.length) {
        return;
      } else {
        router.replace(`/evaluate/${parseInt(index) + 1}`);
      }

    } catch (e) {

    }
  }
  return (
    <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={{ flexGrow: 1 }}
    bounces={false}
    scrollEnabled={false}
    >
          <Header date={sessionImages.length > 0 ? sessionImages[index].created_at : ""}/>
          <View style={styles.container}>
          <TouchableOpacity onPress={goBackward}><FontAwesomeIcon icon={faChevronLeft} color="gray" size={33} style={styles.leftArrow}/></TouchableOpacity>
              <View style={styles.imageContainer}>
                  <Image source={{ uri: `${currImage.image_url}` }} style={styles.image}/>
              </View>
              <TouchableOpacity onPress={goForward}><FontAwesomeIcon icon={faChevronRight} color="gray" size={33} style={styles.rightArrow}/></TouchableOpacity>
          </View>
          <View style={styles.wheelContainer}>
              { emotions }
              <Circle index={index}/>
          </View>
      </ScrollView>
  );
}
