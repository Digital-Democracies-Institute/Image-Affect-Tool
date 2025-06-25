// dependencies
//import { SafeAreaView, View, Text } from "react-native";
import { SafeAreaView, View, Text, Platform } from "react-native";
//import MarblingSketch from "@/components/marbling/MarblingSketch";
import MarblingCanvas from "@/components/MarblingCanvas";

import { styles } from "./styles";

// components
import VisualOptions from "@/components/VisualOption/VisualOption";
import { router } from "expo-router";

export default function VisualScreen() {
  const visualOptions = [
    {
      title: "Marbling Visualization per Session",
      description:
        "The aggregation of affects you tagged for each session visualized as paper marbling.",
      onPress: () => router.push("/(app)/(tabs)/settings/marbling"),
    },
    //{
    //  title: "Gumball",
    //  description: "A vivid collection of your affects",
    //  route: "/(app)/gumballSession",
    //},
    // {
    //   title: "Image Wall",
    //   description: "Images categorized by affects",
    //   route: "/(app)/imageWalls",
    // },
  ];

  return (
    <>
      <SafeAreaView style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Data Visualizations</Text>
        </View>
        <Text style={styles.notice}>
          <Text style={styles.bold}>Note:</Text> This page is under
          construction, please check back soon.
        </Text>
        <View style={styles.optionContainer}>
          {visualOptions.map((item, index) => (
            <View key={index}>
              <VisualOptions
                title={item.title}
                description={item.description}
                onPress={item.onPress}
              />
            </View>
          ))}
        </View>
        <MarblingCanvas />
      </SafeAreaView>
    </>
  );
}
