// dependencies
import { View, Text } from "react-native";
import { useState } from "react";
import { Link } from "expo-router";
import { styles } from "./styles";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "@/features/authentication/authSlice";
import { router } from "expo-router";
import {
  ValidateEmail,
  ValidatePassword,
  ValidateReason,
  ValidateUsername,
} from "@/services/Validate";
import config from "../../../config";

// components
import InputField from "@/components/InputField/InputField";
import Button from "@/components/Button/Button";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [emailError, setEmailError] = useState("");

  const dispatch = useDispatch();

  const info = {
    username: "150 characters or fewer.\nLetters, digits and @/./+/-/_ only.",
    reason: "Please explain why you'd like to join the beta.",
    password:
      "\u2022 Can't be too similar to your personal information.\n\u2022 Must contain at least 8 characters.\n\u2022 Can't be too obvious\n\u2022 Can't be entirely numeric.",
  };

  const handleSignUp = async () => {
    const usernameRes = ValidateUsername(username);
    const emailRes = ValidateEmail(email);
    const passwordRes = ValidatePassword(password);
    const reasonRes = ValidateReason(reason);

    if (!usernameRes.res) {
      setUsernameError(usernameRes.error);
    } else {
      setUsernameError("");
    }
    if (!emailRes.res) {
      setEmailError(emailRes.error);
    } else {
      setEmailError("");
    }
    if (!passwordRes.res) {
      setPasswordError(passwordRes.error);
    } else {
      setPasswordError("");
    }
    if (!reasonRes.res) {
      setReasonError(reasonRes.error);
    } else {
      setReasonError("");
    }

    if (
      !usernameRes.res ||
      !emailRes.res ||
      !passwordRes.res ||
      !reasonRes.res
    ) {
      return;
    } else {
      // temp
      const data = {
        username,
        email,
        password,
        request_reason: reason,
      };
      try {
        const res = await axios.post(
          `${config.apiBaseUrl}/instagram_scroll/api/register/`,
          data,
        );
        dispatch(login(data));
      } catch (e) {
        console.error(e);
        return;
      }
      router.dismissAll();
      router.replace("/pending");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <InputField
          inputFieldName={"Username"}
          inputState={username}
          setInputState={setUsername}
          signupInfo={info["username"]}
          headerStyle={{ marginBottom: 5 }}
        />
        <View style={styles.errorContainer}>
          {usernameError && (
            <Text
              style={usernameError ? styles.errorActive : styles.errorInactive}
            >
              {usernameError}
            </Text>
          )}
        </View>
        <InputField
          inputFieldName={"Request Reason"}
          inputState={reason}
          setInputState={setReason}
          signupInfo={info["reason"]}
          headerStyle={{ marginBottom: 5 }}
          largeInputField
        />
        <View style={styles.errorContainer}>
          {reasonError && (
            <Text
              style={reasonError ? styles.errorActive : styles.errorInactive}
            >
              {reasonError}
            </Text>
          )}
        </View>
        <InputField
          inputFieldName="Email"
          inputState={email}
          setInputState={setEmail}
          headerStyle={{ marginBottom: 5 }}
        />
        <View style={styles.errorContainer}>
          {emailError && (
            <Text
              style={emailError ? styles.errorActive : styles.errorInactive}
            >
              {emailError}
            </Text>
          )}
        </View>
        <InputField
          inputFieldName="Password"
          inputState={password}
          setInputState={setPassword}
          signupInfo={info["password"]}
          headerStyle={{ marginBottom: 5 }}
        />
        <View style={styles.errorContainer}>
          {passwordError && (
            <Text
              style={passwordError ? styles.errorActive : styles.errorInactive}
            >
              {passwordError}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <Button buttonName="Create Account" handlePress={handleSignUp} />
        <View style={styles.linkContainer}>
          <Link style={styles.link} replace href="/signin">
            Back
          </Link>
        </View>
      </View>
    </View>
  );
}
