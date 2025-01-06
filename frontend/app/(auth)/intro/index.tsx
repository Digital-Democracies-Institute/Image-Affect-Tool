// dependencies
import { SafeAreaView, View, ScrollView,Text, Image } from 'react-native';
import { styles } from './styles';
import { router } from 'expo-router';

// components
import Button from '@/components/Button/Button';

export default function IntroScreen() {
  const navigateToSignin = () => {
    router.replace('/signin');
  }
  return (
    <SafeAreaView style={styles.sav}>
        <ScrollView contentContainerStyle={styles.scrollview}>
            <View style={[styles.container, {justifyContent: 'center'}]}>
                <Text style={styles.header}>
                    Image & Affect
                </Text>
                <Text style={styles.header}>
                    Tool
                </Text>
                <Image resizeMode="contain" style={styles.image} source={require('../../../assets/images/ChevronsDown.png')} height={12}/>
            </View>
            <View style={[styles.container, {justifyContent: 'space-between'}]}>
                <Text style={styles.text}>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla pretium sagittis massa, vel tincidunt ipsum facilisis ac. Pellentesque habitant morbi tristique senectus et netus.</Text>                
                <View>
                  <Button buttonName={"Explore"} handlePress={navigateToSignin}/>
                </View>                
            </View>            
            
        </ScrollView>
    </SafeAreaView>
  );
}