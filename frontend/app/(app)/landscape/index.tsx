import { SafeAreaView, View, Text, Dimensions } from 'react-native';
import Header from '@/components/Header/Header';
import Circle from '@/components/Circle/Circle';
import Button from '@/components/Button/Button';
import SubHeader from '@/components/SubHeader/SubHeader';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faArrowTurnDown } from '@fortawesome/free-solid-svg-icons';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { styles } from './styles';
import { router } from 'expo-router';

export default function LandscapeScreen() {

    const handlePress = () => {
        router.push('/(app)/marbling');
    }

    const onPress = () => {
        router.back();
    }

    return (
        <>
            <Header />
            <SafeAreaView style={{flex: 1, alignItems: 'center', marginHorizontal: 25}}>
                <SubHeader title='Affective Landscape' onPress={onPress}/>
                <View style={{flex: 1, flexDirection: 'column', justifyContent: 'center', rowGap: 60}}>
                    <View style={{position: 'relative'}}>
                        <View style={{position: 'absolute', top: 120, right: 170, zIndex: 3,     transform:[ {rotateZ:"-40deg"}]}}>
                            <FontAwesomeIcon icon={faArrowRight} color={'red'} size={45}/>
                        </View>                        
                        <Circle />
                    </View>                    
                    <View>
                        <Text style={styles.text}>Please press the “+” in</Text>
                        <Text style={styles.text}>Image <Text style={{textDecorationLine: 'underline'}}>Evaluation</Text> to access the</Text>
                        <Text style={styles.text}>Affective Landscapes</Text>
                    </View>                    
                </View>
                <View style={{marginBottom: 50}}>
                    <Button buttonName='Session Landscape' handlePress={handlePress}/>
                </View>                
            </SafeAreaView>
        </>        
    );
}