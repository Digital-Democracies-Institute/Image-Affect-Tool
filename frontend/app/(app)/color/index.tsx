// dependencies
import { View, Text } from 'react-native';
import { styles } from './styles';

// components
import Header from '@/components/Header/Header';
import ColorOption from '@/components/ColorOption/ColorOption';

export default function ColorScreen() {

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
                        <View key={index}>
                        <ColorOption index={index} emotion={item} />
                        </View>
                    ))}
                </View>
            </View>
        </>
    )
}