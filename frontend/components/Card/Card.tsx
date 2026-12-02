import { View, Image, Text, Animated, Button } from "react-native";
import { ImageSourcePropType } from "react-native/types";
import { styles } from "./styles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faPlay } from "@fortawesome/free-solid-svg-icons";
import DeleteSessionButton from "@/components/DeleteSessionButton/DeleteSessionButton";
import DownloadSessionButton from "@/components/DownloadSessionButton/DownloadSessionButton";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { selectAuth } from "@/features/authentication/authSlice";
import {
  progressService,
  MockProgressService,
} from "@/services/ProgressService";
import Svg, { Circle, Text as SvgText } from "react-native-svg";

interface Card {
  imagePhoto?: string;
  date?: string;
  taskId?: string;
  status?: string;
  getSessions?: () => void;
}

export default function Card({
  imagePhoto,
  date,
  taskId,
  status,
  getSessions,
}: Card) {
  const { token } = useSelector(selectAuth);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const animatedProgress = useRef(new Animated.Value(0)).current;

  // Format date safely with null check to avoid type error
  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  // Poll for progress when status is IN_PROGRESS
  useEffect(() => {
    // Clear any existing interval when component updates or unmounts
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Reset states when status changes
    setError(null);
    setProgress(null);
    animatedProgress.setValue(0);

    // Only start polling if status is IN_PROGRESS and we have a taskId
    if (status === "IN_PROGRESS" && taskId) {
      console.log("Starting progress polling for task:", taskId);

      // Initial fetch
      fetchProgress();

      // Set up polling interval
      intervalRef.current = setInterval(fetchProgress, 2000);
    }

    // Cleanup function to clear interval when component unmounts or dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status, taskId, token]);

  // Function to fetch progress from the API
  const fetchProgress = async () => {
    if (!taskId) return;

    try {
      const response = await progressService.getProgress(taskId, token);
      console.log("Progress update:", response.progress);

      // Update progress state
      setProgress(response.progress);

      // Animate the progress change
      Animated.timing(animatedProgress, {
        toValue: response.progress || 0,
        duration: 500,
        useNativeDriver: false,
      }).start();

      // If progress is 100%, stop polling
      if (response.progress === 100) {
        if (getSessions) {
          // refresh sessions after progress is done
          getSessions();
        }
        // Stop polling when task is complete
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        return;
      }

      // If progress is -1, it's an error state
      if (response.progress === -1) {
        setError("Processing failed. Please try again.");
        window.alert("Processing failed. Please try again.");
        // Stop polling on error
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    } catch (e) {
      console.error("Error fetching progress:", e);
      setError("Failed to fetch progress. Please try again.");
      window.alert("Failed to fetch progress. Please try again.");
    }
  };

  // Calculate the SVG circle properties for the progress indicator
  const size = 48;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  // Create an animated progress value for the SVG
  const progressOffset = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  // Determine the color based on progress state
  const progressColor = error ? "#FF6B6B" : "#4CAF50"; // Red for error, green for progress

  // Temporary test function to simulate error
  const simulateError = () => {
    if (taskId && progressService instanceof MockProgressService) {
      const mockService = progressService as MockProgressService;
      mockService.simulateError(taskId);
      // Force a progress check
      fetchProgress();
    }
  };

  return (
    <View>
      <View style={styles.ImageContainer}>
        <Image source={{ uri: imagePhoto }} style={styles.cardContainer} />
        <View style={styles.iconContainer}>
          {status === "IN_PROGRESS" ? (
            <Svg width={size} height={size}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="#E0E0E0"
                strokeWidth={strokeWidth}
                fill="none"
              />
              <AnimatedCircle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={progressColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={progressOffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            </Svg>
          ) : (
            <FontAwesomeIcon icon={faPlay} style={styles.playIcon} size={36} />
          )}
        </View>
        {taskId && <DeleteSessionButton taskId={taskId} />}
        {taskId && status === "COMPLETED" && (
          <DownloadSessionButton taskId={taskId} />
        )}
      </View>
      <View style={styles.cardHeader}>
        <Text style={styles.cardHeaderText}>{formattedDate}</Text>
      </View>
    </View>
  );
}

// Create an animated version of the Circle component
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
