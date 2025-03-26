import { View, Text, TouchableHighlight } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { styles } from "./styles";
import { faArrowUp } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { router } from "expo-router";

interface DropDownitems {
  title: string;
  subtitle: string;
  link: string;
}

export default function DropDownItems({
  title,
  subtitle,
  link,
}: DropDownitems) {
  const [pressedText, setPressedText] = useState(false);

  const handlePress = () => {
    setPressedText(!pressedText);
  };

  return (
    <TouchableHighlight
      onPressIn={handlePress}
      onPressOut={handlePress}
      onPress={() => {
        router.push(link);
      }}
      style={styles.touchableContainer}
      underlayColor={"#1c1e21"}
    >
      <View style={[styles.itemContainer]}>
        <View style={styles.iconContainer}>
          <Text
            style={[
              styles.title,
              pressedText ? styles.pressedText : styles.unpressedText,
            ]}
          >
            {title}
          </Text>
          <FontAwesomeIcon
            icon={faArrowUp}
            color={pressedText ? "white" : "black"}
          />
        </View>
        <Text
          style={[
            styles.subtitle,
            pressedText ? styles.pressedText : styles.unpressedText,
          ]}
        >
          {subtitle}
        </Text>
      </View>
    </TouchableHighlight>
  );
}
