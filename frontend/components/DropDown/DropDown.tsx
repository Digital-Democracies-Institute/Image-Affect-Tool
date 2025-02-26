import { View, Text } from 'react-native';
import { styles } from './styles';
import DropDownItems from '../DropDownItems/DropDownItems';

export default function DropDown() {

    const items = [
        {
            title: "Upload Video / Gallery",
            subtitle: "Upload to Extract Photos",
            link: "/(app)/gallery"
        },
        // {
        //     title: "Evaluate",
        //     subtitle: "Start from Last Photo",
        //     link: "/(app)/evaluate"
        // },
        {
            title: "Visualizations",
            subtitle: "Affect Datas",
            link: "/(app)/visual"
        },
        {
            title: "Project Info",
            subtitle: "What, Why, and How",
            link: "/(app)/info"
        }
    ]

    return (
        <View style={styles.dropDownContainer}>
            <View style={styles.headerContainer}>
                <Text style={styles.subheader}>Image and Affect Tool</Text>
                <Text style={styles.header}>Menu</Text>
            </View>
            <View style={styles.divider} />
            { items.map((item, index) => (
                <View key={index}>
                    <DropDownItems title={item.title} subtitle={item.subtitle} link={item.link}/>
                </View>
            ))}
        </View>
    );
}