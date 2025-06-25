import { Redirect } from "expo-router";
import { useSelector } from "react-redux";
import { selectAuth } from "../features/authentication/authSlice";

export default function Default() {
  const { user_id } = useSelector(selectAuth);

  return (
    <>
      {user_id ? (
        <Redirect href="/(app)/(tabs)/gallery" />
      ) : (
        <Redirect href="/(auth)/intro" />
      )}
    </>
  );
}
