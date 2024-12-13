import { Redirect } from 'expo-router';
import { useSelector } from 'react-redux';
import { selectAuth } from '../features/authentication/authSlice';
import { LogBox } from 'react-native';

LogBox.ignoreAllLogs(); 

export default function Default() {

  const { user_id } = useSelector(selectAuth);

  // Replace true with user_id when handing off - used true for ease of development

  return (
    <>
    { user_id ? 
      <Redirect href="/(app)/gallery" />
      :
      <Redirect href="/intro" />
    }
    </>    
  );
}
