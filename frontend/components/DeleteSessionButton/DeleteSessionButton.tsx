import { TouchableOpacity, Platform } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { styles } from "./styles";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { selectAuth } from "@/features/authentication/authSlice";
import { setSession } from "@/features/authentication/sessionSlice";
import config from "../../config";
import { axiosConfig } from "../../utils/axios-config";

interface DeleteSessionButtonProps {
  taskId: string;
}

export default function DeleteSessionButton({
  taskId,
}: DeleteSessionButtonProps) {
  const { token } = useSelector(selectAuth);
  const dispatch = useDispatch();

  // Confirm deletion with browser's native confirm dialog
  const confirmDelete = () => {
    // Using the native browser confirm for web compatibility
    const userConfirmed = window.confirm(
      "Are you sure you want to delete this scroll session?",
    );
    if (userConfirmed) {
      deleteSession();
    }
  };

  // Delete the session using API call
  const deleteSession = async () => {
    try {
      await axios.delete(
        `${config.apiBaseUrl}/image_affect/api/scroll-sessions/${taskId}/`,
        {
          ...axiosConfig,
          headers: {
            ...axiosConfig.headers,
            Authorization: `Token ${token}`,
          },
        },
      );

      // Refresh the session list after successful deletion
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
      console.error("Error deleting session:", e);
      // Using native alert for web compatibility
      window.alert("Failed to delete the session. Please try again later.");
    }
  };

  return (
    <TouchableOpacity onPress={confirmDelete} style={styles.deleteButton}>
      <FontAwesomeIcon icon={faTrash} style={styles.trashIcon} size={14} />
    </TouchableOpacity>
  );
}
