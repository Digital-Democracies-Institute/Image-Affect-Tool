import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { styles } from './styles';
import { useSelector, useDispatch } from 'react-redux';
import { useState } from 'react';
import { selectColors, setColor } from '@/features/authentication/colorSlice';
import { Button } from 'react-native';

import ColorPicker, { Panel5, Swatches, OpacitySlider, colorKit } from 'reanimated-color-picker';


interface colorOption {
  index: number;
  emotion: string;
}

interface selectColor {
    hex: string;
}

export default function ColorOption({ index, emotion}: colorOption) {

    const [showModal, setShowModal] = useState(false);

    const dispatch = useDispatch();

    const { colors } = useSelector(selectColors);

    const onSelectColor = ({ hex }: selectColor) => {
        const data = { 
            index: index,
            color: colorKit.RGB(hex).string(true),
        }
        dispatch(setColor(data));
        console.log(data);
    }

    const customSwatches = new Array(6).fill('#fff').map(() => colorKit.randomRgbColor());


    return (
        <TouchableOpacity onPress={() => setShowModal(true)}>
            <View key={index} style={styles.colorRow}>
                <Text style={styles.emotion}>
                    {emotion}
                </Text>
                <View style={[styles.circle, {backgroundColor: colors[index]}]} />
            </View>
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <Modal style={{flex: 1, justifyContent: 'center', alignItems: 'center'}} visible={showModal} animationType='slide'>
                    <View style={styles.container}>
                        <View style={styles.pickerContainer}>
                        <ColorPicker
                            value={colors[index]}
                            sliderThickness={25}
                            thumbSize={24}
                            thumbShape="circle"
                            onChange={onSelectColor}>
                            <Panel5 style={styles.panelStyle} />

                            <OpacitySlider style={styles.sliderStyle} adaptSpectrum />
                            <Swatches style={styles.swatchesContainer} swatchStyle={styles.swatchStyle} colors={customSwatches} />
                        </ColorPicker>
                            <Button title='Ok' onPress={() => setShowModal(false)} />
                        </View>                    
                    </View>                    
                </Modal>
            </View>            
        </TouchableOpacity>        
    );
}