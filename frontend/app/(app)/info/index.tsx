import { SafeAreaView, View, ScrollView,Text, Image } from 'react-native';
import Button from '@/components/Button/Button';
import { styles } from './styles';
import Header from '@/components/Header/Header';

export default function InfoScreen() {
  return (
    <>
        <Header />
        <SafeAreaView style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.header}>
                    Image and Affect Tool
                </Text>
            </View>            
            <Text style={styles.text}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla luctus, nulla nec molestie vestibulum, ante erat efficitur odio, ac mollis velit justo quis massa. In faucibus convallis tempor. Pellentesque sed placerat quam, sit amet ornare risus.
            </Text>
            <Text style={styles.text}>
            Ut ullamcorper erat et tortor scelerisque posuere. Proin nec dignissim metus. Etiam consectetur lorem sed augue blandit vestibulum. Phasellus semper venenatis mi in feugiat. Suspendisse condimentum justo ante, vel laoreet eros efficitur at. In pulvinar, odio eu vulputate luctus, orci nulla rhoncus ipsum, et dapibus libero quam sit amet lorem.
            </Text>
        </SafeAreaView>
    </>
  );
}