import { SafeAreaView, View, TouchableHighlight, Text } from 'react-native';
import Button from '@/components/Button/Button';
import { styles } from './styles';
import Header from '@/components/Header/Header';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';
import VisualOptions from '@/components/VisualOption/VisualOption';

export default function VisualScreen() {
    const visualOptions = [
        {
            title: 'Affective Landscape',
            description: 'Animated landscape that retraces the trials of your fingers',
            route: '/(app)/landscape'
        },
        {
            title: 'Gumball',
            description: 'A vivid collection of your affects',
            route:'/(app)/marbling'
        },
        {
            title: 'Image Wall',
            description: 'Images categorized by affects',
            route: '/(app)/imageContainers'
        }
    ];

    return (
    <>
        <Header />
        <SafeAreaView style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.header}>
                    Data Visualizations
                </Text>
            </View>
                <View  style={styles.optionContainer}>
                    { visualOptions.map((item, index) => (
                        <View key={index}>
                            <VisualOptions title={item.title} description={item.description} route={item.route}/>
                        </View>                        
                    ))}
                </View>
        </SafeAreaView>
    </>
    );
}