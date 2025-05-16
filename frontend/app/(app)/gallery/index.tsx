// dependencies
import {
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { selectSession } from "@/features/authentication/sessionSlice";
import { setSession } from "@/features/authentication/sessionSlice";
import { selectAuth } from "@/features/authentication/authSlice";
import { useSelector, useDispatch } from "react-redux";
import React, { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { styles } from "./styles";
import axios from "axios";

import config from "../../../config";
import { axiosConfig } from "../../../utils/axios-config";

// components
import Upload from "@/components/Upload/Upload";
import Card from "@/components/Card/Card";
import Header from "@/components/Header/Header";

export default function GalleryScreen() {
  const dispatch = useDispatch();

  const { session } = useSelector(selectSession);

  const { token } = useSelector(selectAuth);

  const [isLoading, setIsLoading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(0);

  const selectImageSession = (index: number) => {
    const task_id = session[index].task_id;

    router.push(`/album/${task_id}`);
  };

  const getProgress = async () => {
    try {
      const res = await axios.get(
        `${config.apiBaseUrl}/instagram_scroll/api/in_progress/`,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig.headers,
            Authorization: `Token ${token}`,
          },
        },
      );

      setIsLoading(false);
      setUploadProgress(0);
      // refetch sessions after progress is done
      getSessions();
    } catch (e) {
      console.error(e);
    }
  };

  const getSessions = useCallback(async () => {
    try {
      const res = await axios.get(
        `${config.apiBaseUrl}/image_affect/api/scroll-sessions/`,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig.headers,
            Authorization: `Token ${token}`,
          },
        },
      );
      dispatch(setSession({ session: res.data }));
    } catch (e) {
      console.error(e);
    }
  }, [dispatch, token]);

  useEffect(() => {
    getSessions();
  }, []);

  return (
    <>
      <Header />
      <SafeAreaView
        style={
          session.length > 0 ? styles.historyContainer : styles.emptyContainer
        }
      >
        <ScrollView>
          <Text style={styles.notice}>
            <Text style={styles.bold}>Note:</Text> Please ensure that you upload
            no more than <Text style={styles.bold}>10 videos</Text>. For now,
            each upload is capped at <Text style={styles.bold}>200 MB </Text>
            (a video length of roughly 1 min 30 s). Thank you! For more
            information on how to use this site, please see our{" "}
            <a
              href="https://docs.digitaldemocracies.org/s/f0948c4d-2dcf-438d-b994-1cc55f25d8f8"
              title="Documentation"
            >
              <Text style={styles.link}>documentation</Text>
            </a>
            .
          </Text>
          <View
            style={[
              styles.scrollview,
              session.length == 0 ? styles.upload : {},
            ]}
          >
            <Upload
              setIsLoading={setIsLoading}
              setUploadProgress={setUploadProgress}
              getProgress={getProgress}
            />
            {session.length > 0 ? (
              session.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => selectImageSession(index)}
                >
                  <Card
                    getSessions={getSessions}
                    status={item.status}
                    imagePhoto={item.preview_images[0]}
                    date={item.created_at}
                    taskId={session[index].task_id}
                  />
                </TouchableOpacity>
              ))
            ) : (
              <></>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
      {isLoading && (
        <View style={styles.focus}>
          <ActivityIndicator size="large" style={{ zIndex: 3 }} />
          {uploadProgress === 0 && (
            <Text
              style={styles.uploadText}
            >{`Uploading... ${uploadProgress.toFixed(2)}%`}</Text>
          )}
        </View>
      )}
    </>
  );
}
