import Header from "@/components/Header/Header";
import { useState, useEffect, useRef } from 'react';
import { View, Image, Dimensions } from 'react-native';
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { styles } from "./styles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import testImage from '@/assets/images/testImage.png';
import EmotionPill from "@/components/EmotionPill/EmotionPill";
import Circle from "@/components/Circle/Circle";

export default function EvaluateScreen() {

  const x0 = Dimensions.get('screen').width / 2;
  const y0 = Dimensions.get('screen').height / 4;
  const r = Dimensions.get('window').width * .3;

  const [emotions, setEmotions] = useState([]);
    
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
      const x = x0 + ((r + 40) * Math.cos(2 * Math.PI * (i / 8)) - (Dimensions.get('window').width * .105));
      const y = y0 + ((r + 40) * Math.sin(2 * Math.PI * (i / 8)) - (Dimensions.get('window').width * .035));

      emotions.push(
        <EmotionPill r={r} x0={x0} y0={y0} index={i - 1} word={affectList[i - 1]} x={x} y={y} granularAffects={granularAffects[i - 1]} />
      );
      setEmotions([...emotions]);
    }
  }, []);
  return (
      <>
          <Header />
          <View style={styles.container}>
              <FontAwesomeIcon icon={faChevronLeft} color="gray" size={33} style={{justifyContent: 'flex-start'}}/>
              <View style={styles.imageContainer}>
                  <Image source={testImage} style={styles.image}/>
              </View>
              <FontAwesomeIcon icon={faChevronRight} color="gray" size={33} style={{justifyContent: 'flex-end'}}/>
          </View>
          <View style={styles.wheelContainer}>
              <View style={{position: 'absolute', width: 5, height: 5, top: y0, left: x0,
            backgroundColor: 'green'}}>

              </View>
              { emotions }
              <Circle />
          </View>
      </>
  );
}