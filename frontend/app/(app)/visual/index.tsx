// dependencies
import { SafeAreaView, View, Text } from "react-native";
import { styles } from "./styles";

// components
import Header from "@/components/Header/Header";
import VisualOptions from "@/components/VisualOption/VisualOption";

export default function VisualScreen() {
  const visualOptions = [
    {
      title: "Affective Landscape",
      description:
        "Animated landscape that retraces the trials of your fingers",
      route: "/(app)/marbling",
    },
    {
      title: "Gumball",
      description: "A vivid collection of your affects",
      route: "/(app)/gumballSession",
    },
    {
      title: "Image Wall",
      description: "Images categorized by affects",
      route: "/(app)/imageWalls",
    },
  ];

  return (
    <>
      <Header />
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
                route={item.route}
              />
            </View>
          ))}
        </View>
      </SafeAreaView>
    </>
  );
}
