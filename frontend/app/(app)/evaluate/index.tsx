import Header from "@/components/Header/Header";
import { useState, useEffect } from 'react';
import { View, Image, Text } from 'react-native';
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { styles } from "./styles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import testImage from '@/assets/images/testImage.png';
import EmotionPill from "@/components/EmotionPill/EmotionPill";

export default function EvaluateScreen() {
  const [images, setImages] = useState([]);
  const [currImage, setCurrImage] = useState(0);
  const [x0, setx0] = useState(0);
  const [y0, sety0] = useState(0);
  const [r, setR] = useState(0);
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

  const handleCircleLayout = (event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    const centerX = x + width / 2;
    const centerY = y + height / 2;

    setx0(centerX);
    sety0(centerY);
    setR((width / 2));
  };

    var Emotions = []

    for (let i = 1; i < 2; i++) {
      let xOffset = 0;
      let yOffset = 0;
      // FIND BETTER WAY TO IMPLEMENT THIS
      if (i == 2) {
        xOffset = -40;
        yOffset = 20;
      } else if (i == 3) {
        xOffset = -80;
      } else if (i == 4) {
        xOffset = -80;
      } else if (i == 5) {
        xOffset = -80;
        yOffset = -20;
      } else if (i == 6) {
        yOffset = -40;
        xOffset = -40;
      } else if (i == 7) {
        yOffset = -20;
      }
      const x = x0 + (r * Math.cos(2 * Math.PI * (i / 8))) + xOffset;
      const y = y0 + (r * Math.sin(2 * Math.PI * (i / 8))) + yOffset;

      const randomKey = Math.random() * 1000000;

      Emotions.push(
        <EmotionPill r={r} x0={x0} y0={y0} key={randomKey} word={affectList[i - 1]} color="rgb(157,246,76)" x={x} y={y} granularAffects={granularAffects[i - 1]} />
      );
    }
  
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
            
              { Emotions }
              <View style={styles.circle} onLayout={handleCircleLayout}>
                  <Text style={styles.plusCenter}>+</Text>
              </View>
          </View>
      </>
  );
}