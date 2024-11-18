import { View, Text, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faUserCircle } from '@fortawesome/free-solid-svg-icons';
import { styles } from './styles';
import Header from '@/components/Header/Header';
import Button from '@/components/Button/Button';
import { logout } from '@/features/authentication/authSlice';
import { router } from 'expo-router';

export default function Color() {

    const emotions = [
        { 
            emotion: 'Hopeful',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Happy',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Fearful',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Bored',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Sad',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Disgusted',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Angry',
            color: '#FFFFFF',
        }, 
        { 
            emotion: 'Interested',
            color: '#FFFFFF',
        }, 
    ]
    return (
        <>
            <Header />
            <View style={styles.container}>
                <Text style={styles.header}>Affect Colors</Text>
                <View style={styles.colorList}>
                    {emotions.map((item, index) => (
                        <View key={index} style={styles.colorRow}>
                            <Text style={styles.emotion}>
                                {item.emotion}
                            </Text>
                            <View style={[styles.circle, {backgroundColor: item.color}]} />
                        </View>
                    ))}
                </View>
            </View>
        </>
    )
}