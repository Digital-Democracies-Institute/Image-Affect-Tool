// dependencies
import { View, Text, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faUserCircle } from '@fortawesome/free-solid-svg-icons';
import { styles } from './styles';
import { logout } from '@/features/authentication/authSlice';
import { router } from 'expo-router';
import { useDispatch } from 'react-redux';

// components
import Header from '@/components/Header/Header';
import Button from '@/components/Button/Button';

export default function Account() {
    const { user_id } = useSelector(selectAuth);
    const dispatch = useDispatch();

    const handleResetPress = () => {
        router.push('/(auth)/forgot');
    }

    const handleLogout = () => {
        router.dismissAll();        
        dispatch(logout());
        router.push('/(auth)/intro');
    }

    return (
        <>
            <Header />
            <View style={styles.container}>
                <View style={styles.profile}>
                    <FontAwesomeIcon color='white' icon={faUserCircle} size={100}/>
                    <Text style={styles.header}>{user_id}</Text>
                </View>
                <View style={styles.filler}/>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={handleResetPress} style={styles.resetButton}>
                        <Text style={styles.text}>Reset Password</Text>
                    </TouchableOpacity>
                    <Button buttonName='Log Out' customColor='#583232' handlePress={handleLogout}/>
                </View>
            </View>
        </>
    )
}