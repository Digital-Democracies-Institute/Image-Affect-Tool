import {
  Stack,
  useRouter,
  useGlobalSearchParams,
  Href,
  useNavigation,
} from "expo-router";
import { useTheme } from "@/hooks/useTheme";
import { TouchableOpacity } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";

const CustomBackButton = ({ destination }: { destination: Href<any> }) => {
  const router = useRouter();
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      onPress={() => {
        if (navigation.canGoBack()) {
          router.back();
        } else {
          router.replace(destination);
        }
      }}
      style={{ marginLeft: 16 }}
    >
      <FontAwesomeIcon icon={faChevronLeft} size={24} color={"white"} />
    </TouchableOpacity>
  );
};

export default function GalleryStackLayout() {
  const { colors } = useTheme();
  const { task_id } = useGlobalSearchParams();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: {
          color: colors.text,
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Gallery" }} />
      <Stack.Screen
        name="album/[task_id]"
        options={{
          title: "Album",
          headerLeft: () => (
            <CustomBackButton
              destination={{ pathname: "/(app)/(tabs)/gallery" }}
            />
          ),
        }}
      />
      <Stack.Screen
        name="evaluate/[index]"
        options={{
          title: "Evaluate",
          headerLeft: () =>
            typeof task_id === "string" ? (
              <CustomBackButton
                destination={{
                  pathname: "/(app)/(tabs)/gallery/album/[task_id]",
                  params: { task_id },
                }}
              />
            ) : null,
        }}
      />
    </Stack>
  );
}
