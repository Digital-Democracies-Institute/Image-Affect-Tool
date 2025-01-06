// dependencies
import { SafeAreaView, View, Text } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { styles } from './styles';
import { router } from 'expo-router';

// components
import Header from '@/components/Header/Header';
import Circle from '@/components/Circle/Circle';
import Button from '@/components/Button/Button';
import SubHeader from '@/components/SubHeader/SubHeader';

export default function LandscapeScreen() {

    const handlePress = () => {
        router.push('/(app)/marbling');
    }

    const navigateBack = () => {
        router.back();
    }

    return (
        <>
            <Header />
            <SafeAreaView style={styles.mainContainer}>
                <SubHeader title='Affective Landscape' onPress={navigateBack}/>
                <View style={styles.contentContainer}>
                    <View style={styles.circleContainer}>
                        <View style={styles.arrow}>
                            <FontAwesomeIcon icon={faArrowRight} color={'red'} size={45}/>
                        </View>                        
                        <Circle />
                    </View>                    
                    <View>
                        <Text style={styles.text}>Please press the “+” in</Text>
                        <Text style={styles.text}>Image <Text style={styles.underline}>Evaluation</Text> to access the</Text>
                        <Text style={styles.text}>Affective Landscapes</Text>
                    </View>                    
                </View>
                <View style={styles.buttonContainer}>
                    <Button buttonName='Session Landscape' handlePress={handlePress}/>
                </View>                
            </SafeAreaView>
        </>        
    );
}