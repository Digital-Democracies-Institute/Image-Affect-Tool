// dependencies
import { View, Text } from "react-native";
import { useState } from "react";
import { Link, router } from "expo-router";
import { styles } from "./styles";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "@/features/authentication/authSlice";
import { useSelector } from "react-redux";
import { selectAuth } from "@/features/authentication/authSlice";
import config from "../../../config";

//components
import InputField from "@/components/InputField/InputField";
import Button from "@/components/Button/Button";

// Get CSRF token from cookie
function getCsrfToken() {
  const name = "csrftoken=";
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(name) === 0) {
      return c.substring(name.length, c.length);
    }
  }
  return "";
}

// Set up axios defaults
axios.defaults.xsrfCookieName = "csrftoken";
axios.defaults.xsrfHeaderName = "X-CSRFToken";
axios.defaults.withCredentials = true;

export default function Signin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const { user_id, token, email } = useSelector(selectAuth);

  const dispatch = useDispatch();

  const csrfToken = getCsrfToken();

  // need to set axios default here to ensure that the document has already been loaded
  axios.defaults.headers.common["X-CSRFToken"] = getCsrfToken();

  // now can handle login
  const handleLogin = async () => {
    const data = {
      username: username,
      password: password,
      "X-CSRF-TOKEN": csrfToken,
    };
    try {
      const res = await axios.post(
        `${config.apiBaseUrl}/instagram_scroll/api/login/`,
        data,
      );
      // store the data in localStorage
      localStorage.setItem("data", res.data);
      console.log(res.data);

      if (router.canDismiss()) {
        router.dismissAll();
        router.replace("/(app)/(tabs)/gallery");
      } else {
        router.replace("/(app)/(tabs)/gallery");
      }

      dispatch(login(res.data));
    } catch (e: any) {
      console.error("Signin error:", e.response?.data || e.message);
      setError(true);
      return;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <InputField
          inputFieldName="Username"
          inputState={username}
          setInputState={setUsername}
          style={{ marginBottom: 20 }}
        />
        <InputField
          inputFieldName="Password"
          inputState={password}
          setInputState={setPassword}
        />
      </View>
      {error ? (
        <Text style={styles.errorText}>
          The username or password is incorrect.
        </Text>
      ) : (
        <></>
      )}
      <View style={styles.buttonContainer}>
        <Button buttonName="Log In" handlePress={handleLogin} />
        <View style={styles.linkContainer}>
          <Link style={styles.link} push href="/forgot">
            Forgot Password?{" "}
          </Link>
          <Link style={styles.link} push href="/signup">
            Create Account
          </Link>
        </View>
      </View>
    </View>
  );
}
