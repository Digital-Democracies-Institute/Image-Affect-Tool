import { View, Text } from 'react-native';
import { styles } from './styles';
import { useSelector } from 'react-redux';
import { selectColors } from '@/features/authentication/colorSlice';
import { useEffect, useState } from 'react';
import { hexToRgb, rgbToHex } from '@/services/Color';

const Color = require('color');

export default function Circle() {

    const { colorDistances, colors } =  useSelector(selectColors);

    const [backgroundColor, setBackgroundColor] = useState('rgba(0,0,0,1)');

    useEffect(() => {
        var alphaR = 0
        var weightedR = 0
        var weightedG = 0
        var weightedB = 0
        var transparencyProduct = 1
        for (let i = 0; i < colors.length; i++) {
            if (colorDistances[i] >= 1) {
                continue;
            }
            var rgba = colors[i].match(/\d+/g);
            var alpha = 1 - colorDistances[i];
            alphaR += alpha * transparencyProduct;
            weightedR += rgba[0] * alpha * transparencyProduct;
            weightedG += rgba[1] * alpha * transparencyProduct;
            weightedB += rgba[2] * alpha * transparencyProduct;
            transparencyProduct *= (1 - alpha)
        }
        if (alphaR == 0) {
            setBackgroundColor('rgba(0,0,0,1)');
        } else {
            const R = weightedR / alphaR;
            const G = weightedG / alphaR;
            const B = weightedB / alphaR;
            const newRGB = `rgba(${R}, ${G}, ${B}, ${alphaR})`;
            setBackgroundColor(newRGB);
        }            
    }, [colorDistances, colors]);

    useEffect(() => {
    }, [backgroundColor]);


    return(
        <View style={[styles.circle, {backgroundColor: backgroundColor}]}>
                  <Text style={styles.plusCenter}>+</Text>
        </View>
    );
}