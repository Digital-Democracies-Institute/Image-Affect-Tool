//dependencies
import { View, Text, Alert } from "react-native";
import { useState } from "react";
import { styles } from "./styles";
import { Link } from "expo-router";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "@/features/authentication/authSlice";

// components
import InputField from "@/components/InputField/InputField";
import Button from "@/components/Button/Button";

export default function HomeScreen() {
  const [email, setEmail] = useState("");

  const dispatch = useDispatch();

  const handleReset = async () => {
    const data = {
      email: email,
    };

    try {
      // Uncomment this when reset password endpoint is fixed.
      // const res = await axios.post(`http://127.0.0.1:8000/instagram_scroll/api/change_password/`, data);
      // dispatch(login(res.data));
      Alert.alert("Success", "A reset email has been sent!", [
        { text: "Okay" },
      ]);
    } catch (e) {
      console.error(e);
      return;
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Please enter the email associated with your account.
      </Text>
      <InputField
        inputFieldName="Email"
        inputState={email}
        setInputState={setEmail}
      />
      <View style={styles.buttonContainer}>
        <Button buttonName="Continue" handlePress={handleReset} />
        <View style={styles.linkContainer}>
          <Link style={styles.link} replace href="/signin">
            Back
          </Link>
        </View>
      </View>
    </View>
  );
}
