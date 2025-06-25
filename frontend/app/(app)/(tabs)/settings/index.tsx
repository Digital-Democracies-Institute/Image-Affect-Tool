import { View, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import TappableLinkRow from "@/components/TappableLinkRow/TappableLinkRow";
import { useTheme } from "@/hooks/useTheme";

const Separator = ({ color }: { color: string }) => (
  <View style={[styles.separator, { backgroundColor: color }]} />
);

export default function SettingsScreen() {
  const { colors } = useTheme();

  const handleAccountPress = () => {
    router.push("/(app)/(tabs)/settings/account");
  };

  const handleColorPress = () => {
    router.push("/(app)/(tabs)/settings/color");
  };

  const handleInfoPress = () => {
    router.push("/(app)/(tabs)/settings/info");
  };

  const handleVisualPress = () => {
    router.push("/(app)/(tabs)/settings/visual");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.secondary }]}>ACCOUNT</Text>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TappableLinkRow
          title="Account Settings"
          onPress={handleAccountPress}
        />
      </View>

      <Text style={[styles.header, { color: colors.secondary }]}>
        APPEARANCE
      </Text>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TappableLinkRow
          title="Affect Color Settings"
          onPress={handleColorPress}
        />
      </View>
      <Text style={[styles.header, { color: colors.secondary }]}>
        EXPERIMENTS
      </Text>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TappableLinkRow title="Visualizations" onPress={handleVisualPress} />
      </View>

      <Text style={[styles.header, { color: colors.secondary }]}>ABOUT</Text>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TappableLinkRow title="Project Info" onPress={handleInfoPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
  },
  section: {
    marginBottom: 30,
  },
  header: {
    fontSize: 13,
    textTransform: "uppercase",
    paddingHorizontal: 15,
    paddingBottom: 5,
    fontFamily: "System",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 15,
  },
});
