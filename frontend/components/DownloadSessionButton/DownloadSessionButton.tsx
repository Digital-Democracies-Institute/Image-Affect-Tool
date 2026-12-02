import { useState } from "react";
import { TouchableOpacity, ActivityIndicator } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { styles } from "./styles";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectAuth } from "@/features/authentication/authSlice";
import config from "../../config";
import { axiosConfig } from "../../utils/axios-config";

interface DownloadSessionButtonProps {
  taskId: string;
}

// The server names the file (scroll-session-<date>-<id>.zip); this is the fallback
function fileNameFrom(disposition: string | undefined, taskId: string) {
  const match = /filename="?([^";]+)"?/.exec(disposition || "");
  return match ? match[1] : `scroll-session-${taskId.slice(0, 8)}.zip`;
}

// Downloads the session as a zip: its images plus CSV files with each image's
// on-screen time, hashes and affects. The API needs the auth token in a header,
// so the zip is fetched here and then saved through a temporary link.
export default function DownloadSessionButton({
  taskId,
}: DownloadSessionButtonProps) {
  const { token } = useSelector(selectAuth);
  const [busy, setBusy] = useState(false);

  const download = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await axios.get(
        `${config.apiBaseUrl}/image_affect/api/scroll-sessions/${taskId}/export/`,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig.headers,
            Authorization: `Token ${token}`,
          },
          responseType: "blob",
        },
      );
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileNameFrom(res.headers["content-disposition"], taskId);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      console.error("Error downloading session:", e);
      window.alert("Failed to download the session. Please try again later.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={download}
      style={styles.downloadButton}
      accessibilityRole="button"
      accessibilityLabel="Download this session's images and data"
      disabled={busy}
    >
      {busy ? (
        <ActivityIndicator size="small" color="#FFFFFF" />
      ) : (
        <FontAwesomeIcon icon={faDownload} style={styles.downloadIcon} size={13} />
      )}
    </TouchableOpacity>
  );
}
