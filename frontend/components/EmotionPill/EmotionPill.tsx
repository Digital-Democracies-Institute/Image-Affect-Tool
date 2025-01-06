import { View, Text, PanResponder, Animated, Dimensions, StyleSheet } from 'react-native';
import { useRef, useMemo, useState, useEffect} from 'react';
import { styles } from './styles';
import { useSelector, useDispatch } from 'react-redux';
import { selectColors, setColorDistance } from '@/features/authentication/colorSlice';
import { setAffect } from "@/features/authentication/sessionSlice";


interface EmotionPillProps {
  word: string;
  x: number;
  y: number;
  x0: number;
  y0: number;
  r: number;
  granularAffects: [string];
  index: number;
  currAffects: [object];
  setcurrAffects: (x: object) => void;
}

export default function EmotionPill({ word, x, y, x0, y0, r, granularAffects, index, currAffects, setcurrAffects }: EmotionPillProps) {

  const pan = useRef(new Animated.ValueXY({ x: x, y: y})).current;
  const [currX, setCurrX] = useState(x);
  const [currY, setCurrY] = useState(y);
  const [distance, setDistance] = useState(r);
  const [currWord, setCurrWord] = useState(word);
  const distances: [number] = useRef([]).current;

  const { colors } = useSelector(selectColors);

  const dispatch = useDispatch();

  useEffect(() => {
    if (distances.length > 0) {
      return;
    }
    for (let i = granularAffects.length; i >= 0; i--) {
      distances.push(r * ((i) / granularAffects.length));
    }
  }, [])

  useEffect(() => {
    setDistance(Math.sqrt(Math.pow(currX - x0, 2) + Math.pow(currY - y0, 2)));
  }, [currX, currY])

  useEffect(() => {
    for (let i = 0; i < granularAffects.length; i++) {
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

  useEffect(() => {
    const normDistance = distance / r;
    const data = { 
      index: index,
      colorDistance: normDistance,
    }
    
    dispatch(setColorDistance(data));

    var percentage = 0;
    if (normDistance < 1) {
      percentage = (1 - normDistance) * 100
      percentage = parseFloat(percentage.toFixed(2))
    }

    const affect = {
      "emotion": currWord,
      "percentage": percentage,
      "x": currX,
      "y": currY,
    }
    currAffects[index] = affect
    setcurrAffects([...currAffects]);

  }, [distance]);

  const hwidth = Dimensions.get('screen').width;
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
        top: y,
        left: x,
        zIndex: 3,
      }, 
      {
        top: translateY,
        left: translateX,
      }])}
      {...panResponder.panHandlers}
      key={index}
    >
      <View style={[styles.pillContainer, { backgroundColor: colors[index] }]}>
        <Text style={styles.pillText}>{currWord}</Text>
      </View>
    </Animated.View>
  );
}
