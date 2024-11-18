import { View, Text, PanResponder, Animated, Dimensions, StyleSheet } from 'react-native';
import { useRef, useMemo, useState, useEffect} from 'react';
import { styles } from './styles';

interface EmotionPillProps {
  color: string;
  word: string;
  x: number;
  y: number;
  key: number;
  x0: number;
  y0: number;
  r: number;
  granularAffects: [string];
}

export default function EmotionPill({ color, word, x, y, key, x0, y0, r, granularAffects}: EmotionPillProps) {

  const pan = useRef(new Animated.ValueXY({ x: x, y: y})).current;
  const [currX, setCurrX] = useState(x);
  const [currY, setCurrY] = useState(y);
  const [distance, setDistance] = useState(r + 30);
  const [currWord, setCurrWord] = useState(word);
  const distances: [number] = useRef([]).current;

  useEffect(() => {
    for (let i = granularAffects.length; i >= 0; i--) {
      distances.push(r * ((i) / granularAffects.length));
    }
  }, [])

  useEffect(() => {
    setDistance(Math.sqrt(Math.pow(x0 - currX, 2) + Math.pow(y0 - currY, 2)));
  }, [currX, currY])

  useEffect(() => {
    for (let i = 0; i < granularAffects.length; i++) {
      console.log(distance);
      console.log(distances[0]);
      if (i == 0 && distances[0] <= distance) {
        setCurrWord(word);
        return;
      } else if (distances[i] < distance) {
        setCurrWord(granularAffects[i - 1]);
        return;
      }
    }
    setCurrWord(granularAffects[granularAffects.length - 1]);
    return;
  }, [distance]);


  const hwidth = Dimensions.get('screen').width - 80;
  const fheight = (Dimensions.get('screen').height / 2);
  const translateX = pan.x.interpolate({inputRange:[0, hwidth], outputRange: [0, hwidth], extrapolate: 'clamp'});
  const translateY = pan.y.interpolate({inputRange:[0, fheight], outputRange: [0, fheight], extrapolate: 'clamp'});

  const panResponder = useMemo(
    () => PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (event, gestureState) => {
        pan.setOffset({ x: pan.x._value, y: pan.y._value});
      },
      onPanResponderMove: (event, gestureState) => {
        pan.setValue({ x: gestureState.dx, y: gestureState.dy});
        setCurrX(event.nativeEvent.pageX);
        setCurrY(event.nativeEvent.pageY - fheight);
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
  }), []);

  return (
    <Animated.View
      style={StyleSheet.flatten([{
        position: 'absolute',
        top: x,
        left: y,
        zIndex: 3,
        
      }, 
      {
        top: translateY,
        left: translateX,
      }])}
      {...panResponder.panHandlers}
      key={key}
    >
      <View style={[styles.pillContainer, { backgroundColor: color }]}>
        <Text style={styles.pillText}>{currWord}</Text>
      </View>
    </Animated.View>
  );
}
