// dependencies
import {
  Affect,
  selectSession,
  setAffect,
} from "@/features/authentication/sessionSlice";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { View, Image, Dimensions, TouchableOpacity } from "react-native";
import { selectAuth } from "@/features/authentication/authSlice";
import { useLocalSearchParams, router } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
import { styles } from "./styles";
import axios from "axios";
import config from "../../../config";

// components
import EmotionPill from "@/components/EmotionPill/EmotionPill";
import Circle from "@/components/Circle/Circle";
import Header from "@/components/Header/Header";
import { ScrollView } from "react-native";

const affectList = [
  "Hopeful",
  "Happy",
  "Fearful",
  "Bored",
  "Sad",
  "Disgusted",
  "Angry",
  "Interested",
];

const granularAffects = [
  [
    // Hopeful
    "Merry",
    "Glad",
    "Optimistic",
    "Trusting",
    "Eager",
    "Confident",
    "Inspired",
    "Assured",
    "Determined",
    "Passionate",
  ],
  [
    //Happy
    "Content",
    "Pleased",
    "Cheerful",
    "Serene",
    "Upbeat",
    "Joyful",
    "Blissful",
    "Jubilant",
    "Thrilled",
    "Ecstatic",
  ],
  [
    //Fear
    "Apprehensive",
    "Hesitant",
    "Uncomfortable",
    "Uneasy",
    "Nervous",
    "Anxious",
    "Worried",
    "Distressed",
    "Scared",
    "Horrified",
    "Terrorized",
  ],
  [
    //boredom
    "Inattentive",
    "Indifferent",
    "Dissatisfied",
    "Grumpy",
    "Apathetic",
    "Frustrated",
    "Tired",
    "Detached",
    "Alienated",
    "Disillusioned",
  ],
  [
    //sadness
    "Low",
    "Glum",
    "Troubled",
    "Lonely",
    "Morose",
    "Heavy-hearted",
    "Hurting",
    "Depressed",
    "Dejected",
    "Heartbroken",
  ],
  [
    //disgust
    "Squeamish",
    "Grossed Out",
    "Disgruntled",
    "Fed Up",
    "Sick",
    "Scandalized",
    "Contemptuous",
    "Repulsed",
    "Apalled",
    "Loathing",
  ],
  [
    //anger
    "Irritated",
    "Displeased",
    "Annoyed",
    "Exasperated",
    "Aggravated",
    "Indignant",
    "Outraged",
    "Irate",
    "Furious",
    "Enraged",
  ],
  [
    // interested
    "Aware",
    "Stirred",
    "Moved",
    "Enticed",
    "Attracted",
    "Fascinated",
    "Keen",
    "Captivated",
    "Absorbed",
    "Obsessed",
  ],
];

export default function EvaluateScreen() {
  const dispatch = useDispatch();
  const { index } = useLocalSearchParams();
  const { token } = useSelector(selectAuth);
  const { sessionImages } = useSelector(selectSession);
  const indexOfEvaluation = index as string;
  const currImage = sessionImages[parseInt(indexOfEvaluation)];
  const affects = currImage.affects;

  // Constants for positioning
  const x0 = Dimensions.get("window").width / 2;
  const y0 = Dimensions.get("window").height * 0.269;
  const r = 150;

  // Only store data in state, not components
  const [currAffects, setcurrAffects] = useState(() => {
    // Create a properly initialized array of 8 affects
    const initialAffects = [];
    
    for (let i = 0; i < 8; i++) {
      // Calculate position for each pill around the circle
      const x = x0 + (r + 10) * Math.cos(2 * Math.PI * ((i + 1) / 8));
      const y = y0 + (r + 10) * Math.sin(2 * Math.PI * ((i + 1) / 8));
      
      // Get existing data or create default
      const existingAffect = affects?.length > i ? affects[i] : null;
      
      initialAffects.push({
        emotion: affectList[i],
        percentage: existingAffect?.percentage || 0,
        x: existingAffect?.x || x,
        y: existingAffect?.y || y
      });
    }
    
    return initialAffects;
  });

  // Render emotion pills as a pure function
  const renderEmotionPills = () => {
    const pills = [];

    for (let i = 0; i < 8; i++) {
      // Calculate position for each pill
      const x = x0 + (r + 10) * Math.cos(2 * Math.PI * ((i + 1) / 8));
      const y = y0 + (r + 10) * Math.sin(2 * Math.PI * ((i + 1) / 8));

      // Get existing affect data or use default position
      const existingAffect = affects?.length > i ? affects[i] : null;

      pills.push(
        <EmotionPill
          key={i}
          r={r}
          x0={x0}
          y0={y0}
          index={i}
          word={affectList[i]}
          x={existingAffect?.x ?? x}
          y={existingAffect?.y ?? y}
          granularAffects={granularAffects[i]}
          currAffects={currAffects}
          setcurrAffects={setcurrAffects}
        />
      );
    }

    return pills;
  };

  const goBackward = async () => {
    try {
      const data = {
        affects: currAffects,
      };
      // const res = await axios.post(`http://127.0.0.1/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      const res = await axios.post(
        `${config.apiBaseUrl}/image_affect/api/images/${currImage.id}/affects/`,
        data,
        { headers: { Authorization: `Token ${token}` } }
      );
      console.log(res.data);
      dispatch(setAffect({ index: index, affects: currAffects }));

      if (parseInt(indexOfEvaluation) - 1 < 0) {
        return;
      } else {
        router.replace(`/evaluate/${parseInt(indexOfEvaluation) - 1}`);
      }
    } catch (e) {}
  };

  const goForward = async () => {
    try {
      const data = {
        affects: currAffects,
      };
      // const res = await axios.post(`http://127.0.0.1/image_affect/api/images/${currImage.id}/affects/`, data ,{ headers: { 'Authorization': `Token ${token}` }});
      // console.log(res.data);
      const res = await axios.post(
        `${config.apiBaseUrl}/image_affect/api/images/${currImage.id}/affects/`,
        data,
        { headers: { Authorization: `Token ${token}` } }
      );
      console.log(res.data);

      dispatch(setAffect({ index: index, affects: currAffects }));

      if (parseInt(indexOfEvaluation) + 1 >= sessionImages.length) {
        return;
      } else {
        router.replace(`/evaluate/${parseInt(indexOfEvaluation) + 1}`);
      }
    } catch (e) {}
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      bounces={false}
      scrollEnabled={false}
    >
      <Header
        date={
          sessionImages.length > 0
            ? sessionImages[parseInt(indexOfEvaluation)].created_at
            : ""
        }
      />
      <View style={styles.container}>
        <TouchableOpacity onPress={goBackward}>
          <FontAwesomeIcon
            icon={faChevronLeft}
            color="gray"
            size={33}
            style={styles.leftArrow}
          />
        </TouchableOpacity>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: `${currImage.image_url}` }}
            style={styles.image}
          />
        </View>
        <TouchableOpacity onPress={goForward}>
          <FontAwesomeIcon
            icon={faChevronRight}
            color="gray"
            size={33}
            style={styles.rightArrow}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.wheelContainer}>
        {renderEmotionPills()}
        <Circle />
      </View>
    </ScrollView>
  );
}
