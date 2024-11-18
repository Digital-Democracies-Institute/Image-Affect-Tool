import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './styles';
import { router } from "expo-router";

export default function SettingsDropDown() {

    const items = [
        {title: "Account Settings", link: "/(app)/account" },
        {title: "Affect Color Settings", link: "/(app)/color"},
    ]

    return (
        <View style={styles.dropDownContainer}>
            { items.map((item, index) => (
                <TouchableOpacity key={index} onPress={() => {router.push(item.link)}} style={[styles.titleContainer]}>
                    <Text style={styles.text}>
                        {item.title}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}