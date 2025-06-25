// dependencies
import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  Image,
  Platform,
} from "react-native";
import { styles } from "./styles";
import { router } from "expo-router";

// components
import Button from "@/components/Button/Button";
import { Spacer } from "@/components/Spacer/Spacer";

export default function IntroScreen() {
  // detect if the device has multitouch capabilities
  const isTouchDevice = window.navigator.maxTouchPoints > 2;
  const navigateToSignin = () => {
    router.replace("/signin");
  };
  // if device does not have multitouch, suggest user changes
  if (!isTouchDevice) {
    return (
      <SafeAreaView style={styles.sav}>
        <ScrollView contentContainerStyle={styles.scrollview}>
          <View style={[styles.container, { justifyContent: "center" }]}>
            <Text style={styles.landing}>
              Thank you for your interest in the Image & Affect tool.{" "}
            </Text>
            <Text style={styles.landing}>
              It seems like you are accessing this from a device that doesn't
              have touch controls.
            </Text>
            <Text style={styles.landing}>
              We don't want to stop you, but this is much better experienced
              using touch controls.{" "}
            </Text>
            <Text style={styles.landing}>
              If you still want to continue, keep scrolling.
            </Text>
          </View>
          <Spacer height="xxxl" />

          <View style={[styles.container, { justifyContent: "center" }]}>
            <Text style={styles.header}>Image & Affect</Text>
            <Text style={styles.header}>Tool</Text>
            <Image
              resizeMode="contain"
              style={styles.image}
              source={require("../../../assets/images/ChevronsDown.png")}
              height={12}
            />
            <Spacer height="xxxl" />
          </View>
          <View style={[styles.container, { justifyContent: "space-between" }]}>
            <Text style={styles.text}>
              A tool for you to record and revisit your emotional reactions to
              online content. We offer several visualization modes to explore
              the impact of online content at the individual and collective
              level. This is a non-commercial artistic and educational project.
            </Text>
            <Spacer height="xxxl" />
            <View>
              <Button buttonName={"Explore"} handlePress={navigateToSignin} />
            </View>
            <Spacer height="xxxl" />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.sav}>
      <ScrollView contentContainerStyle={styles.scrollview}>
        <View style={[styles.container, { justifyContent: "center" }]}>
          <Text style={styles.header}>Image & Affect</Text>
          <Text style={styles.header}>Tool</Text>
          <Image
            resizeMode="contain"
            style={styles.image}
            source={require("../../../assets/images/ChevronsDown.png")}
            height={12}
          />
          <Spacer height="xxxl" />
        </View>
        <View style={[styles.container, { justifyContent: "space-between" }]}>
          <Text style={styles.text}>
            A tool for you to record and revisit your emotional reactions to
            online content. We offer several visualization modes to explore the
            impact of online content at the individual and collective level.
            This is a non-commercial artistic and educational project.
          </Text>
          <Spacer height="xxxl" />
          <View>
            <Button buttonName={"Explore"} handlePress={navigateToSignin} />
          </View>
          <Spacer height="xxxl" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
