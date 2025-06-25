import { View, Text, PanResponder, Animated, Easing } from "react-native";
import { useRef, useMemo, useState, useEffect } from "react";
import { styles } from "./styles";
import { useSelector, useDispatch } from "react-redux";
import {
  selectColors,
  setColorDistance,
} from "@/features/authentication/colorSlice";
import { Affect } from "@/features/authentication/sessionSlice";

interface EmotionPillProps {
  word: string;
  x: number;
  y: number;
  x0: number;
  y0: number;
  r: number;
  granularAffects: string[];
  index: number;
  currAffects: Affect[];
  setcurrAffects: (x: Affect[]) => void;
}

export default function EmotionPill({
  word,
  x,
  y,
  x0,
  y0,
  r,
  granularAffects,
  index,
  currAffects,
  setcurrAffects,
}: EmotionPillProps) {
  // Animation
  const pan = useRef(new Animated.ValueXY()).current;

  // Current position and word
  const [pillPosition, setPillPosition] = useState({ x, y });
  const [displayWord, setDisplayWord] = useState(word);

  // Redux
  const { colors } = useSelector(selectColors);
  const dispatch = useDispatch();

  // Calculate distance from center and update effects
  useEffect(() => {
    const dist = Math.sqrt(
      Math.pow(pillPosition.x - x0, 2) + Math.pow(pillPosition.y - y0, 2),
    );

    const inside = dist <= r;

    // Only apply color/word effects if inside circle
    if (inside) {
      // Calculate normalized distance (0 at center, 1 at edge)
      const normDist = Math.min(dist / r, 1);

      // Update color
      dispatch(
        setColorDistance({
          index,
          colorDistance: normDist,
        }),
      );

      // Update word based on distance from center
      if (normDist < 1) {
        // Map to appropriate granular affect
        const segment = 1 / granularAffects.length;
        let selectedWord = word;

        for (let i = 0; i < granularAffects.length; i++) {
          if (normDist < (i + 1) * segment) {
            selectedWord = granularAffects[granularAffects.length - i - 1];
            break;
          }
        }

        setDisplayWord(selectedWord);

        // Update affect percentage
        const percentage = (1 - normDist) * 100;

        // Create a copy of the current affects array
        const newAffects = [...currAffects];

        // Update the current affect with new values
        newAffects[index] = {
          ...currAffects[index],
          emotion: selectedWord,
          percentage: parseFloat(percentage.toFixed(2)),
          x: pillPosition.x,
          y: pillPosition.y,
        };

        setcurrAffects(newAffects);
      }
    } else {
      // Reset to original word if outside
      setDisplayWord(word);

      // Reset color effect
      dispatch(
        setColorDistance({
          index,
          colorDistance: 1.0,
        }),
      );

      // Create a copy of the current affects array
      const newAffects = [...currAffects];

      // Update the current affect with default values
      newAffects[index] = {
        ...currAffects[index],
        emotion: word,
        percentage: 0,
        x: pillPosition.x,
        y: pillPosition.y,
      };

      setcurrAffects(newAffects);
    }
  }, [pillPosition]);

  const [isDragging, setIsDragging] = useState(false);
  // Simple pan responder
  const panResponder = useMemo(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      // When drag starts
      onPanResponderGrant: () => {
        setIsDragging(true);
        // Store current position as offset
        pan.setOffset({
          // @ts-ignore
          x: pan.x._value,
          // @ts-ignore
          y: pan.y._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },

      // When dragging
      onPanResponderMove: (_, gestureState) => {
        // Update animated value
        pan.setValue({
          x: gestureState.dx,
          y: gestureState.dy,
        });

        // Calculate absolute position for distance checks
        // @ts-ignore
        const newX = x + pan.x._offset + gestureState.dx;
        // @ts-ignore
        const newY = y + pan.y._offset + gestureState.dy;

        // Update position
        setPillPosition({ x: newX, y: newY });
      },

      // When drag ends
      onPanResponderRelease: (_, gestureState) => {
        // Get current position
        setIsDragging(false);
        // @ts-ignore
        const currentX = x + pan.x._offset + gestureState.dx;
        // @ts-ignore
        const currentY = y + pan.y._offset + gestureState.dy;

        // Check if inside circle
        const dist = Math.sqrt(
          Math.pow(currentX - x0, 2) + Math.pow(currentY - y0, 2),
        );

        if (dist <= r) {
          // If inside, just stay there
          pan.flattenOffset();
        } else {
          // Immediately update position state to prevent UI flicker
          setPillPosition({ x, y });

          // Then reset the offset
          pan.setOffset({ x: 0, y: 0 });

          // Simple animation directly back to zero offset
          Animated.timing(pan, {
            toValue: { x: 0, y: 0 },
            duration: 150,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }).start();
        }
      },
    });
  }, []);

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: y,
          left: x,
          zIndex: 3,
        },
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: isDragging ? 1.5 : 1 },
          ],
        },
        { cursor: isDragging ? "grabbing" : "grab" } as any,
      ]}
      {...panResponder.panHandlers}
    >
      <View style={[styles.pillContainer, { backgroundColor: colors[index] }]}>
        <Text style={[styles.pillText, isDragging && { marginBottom: 10 }]}>
          {displayWord}
        </Text>
      </View>
    </Animated.View>
  );
}
