import {
  View,
  Image,
  ImageSourcePropType,
  TouchableOpacity,
} from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "expo-router";
import { styles } from "./styles";

interface ImageCard {
  imagePhoto: ImageSourcePropType;
  index: number;
  select: number[];
  task_id: string;
}

export default function ImageCard({
  imagePhoto,
  index,
  select,
  task_id,
}: ImageCard) {
  const router = useRouter();

  const navigateToEvaluate = () => {
    router.push(`/(app)/(tabs)/gallery/evaluate/${index}?task_id=${task_id}`);
  };

  return (
    <TouchableOpacity onPress={navigateToEvaluate}>
      <View style={styles.ImageContainer}>
        <Image source={{ uri: imagePhoto }} style={styles.cardContainer} />
        {select[index] === 1 ? (
          <View style={styles.checkIconContainer}>
            <FontAwesomeIcon
              icon={faCheck}
              style={styles.checkIcon}
              size={28}
              color={"black"}
            />
          </View>
        ) : (
          <></>
        )}
      </View>
    </TouchableOpacity>
  );
}
