import { View, Text } from 'react-native';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';

export default function Testpage() {
    const { username, password } = useSelector(selectAuth);
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <Text style={{fontSize: 25, color: 'white'}}>username: {username ? username : "Not Signed In"}</Text>
            <Text style={{fontSize: 25, color: 'white'}}>password: {password ? password : "Not Signed In"}</Text>
        </View>
    )
}