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
import { ScrollView } from 'react-native-gesture-handler';
import ColorOption from '@/components/ColorOption/ColorOption';

export default function Color() {

    const emotions = [
            'Hopeful',
            'Happy',
            'Fearful',
            'Bored',
            'Sad',
            'Disgusted',
            'Angry',
            'Interested',
    ]
    return (
        <>
            <Header />
            <View style={styles.container}>
                <Text style={styles.header}>Affect Colors</Text>
                <View style={styles.colorList}>
                    {emotions.map((item, index) => (
                        <ColorOption index={index} emotion={item} />
                    ))}
                </View>
            </View>
        </>
    )
}