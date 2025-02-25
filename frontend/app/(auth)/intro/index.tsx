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
                <Text style={styles.text}>A tool for you to record and revisit your emotional reactions to online content. We offer several visualization modes to explore the impact of online content at the individual and collective level. This is a non-commercial artistic and educational project.
                </Text>                
                <View>≈
                  <Button buttonName={"Explore"} handlePress={navigateToSignin}/>
                </View>                
            </View>            
            
        </ScrollView>
    </SafeAreaView>
  );
}