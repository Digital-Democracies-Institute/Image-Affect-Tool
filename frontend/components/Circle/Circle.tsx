import { View, Text, Dimensions } from 'react-native';
import { styles } from './styles';
import { useSelector } from 'react-redux';
import { selectColors } from '@/features/authentication/colorSlice';
import { useEffect } from 'react';

const Color = require('color');

export default function Circle() {

    const { colorDistances, colors } =  useSelector(selectColors);

    useEffect(() => {
        let ActiveCols = 0;
        for (let i = 0; i < colors.length; i++) {
            if (colorDistances[i] >= 0.95) {
                continue;
            }
            ActiveCols += 1;
            const b = 1 - colorDistances[i];
            const h = 
        }
    }, [colorDistances, colors]);


    return(
        <View style={styles.circle}>
                  <Text style={styles.plusCenter}>+</Text>
        </View>
    );
}