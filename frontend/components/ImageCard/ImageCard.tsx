import { View, Image, ImageSourcePropType, TouchableOpacity }from 'react-native';
import { styles } from './styles';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { useState } from 'react';

interface ImageCard {
    imagePhoto: ImageSourcePropType;
    index: number;
    setSelect: (list: number[]) => void;
    select: number[];
}

export default function ImageCard({ imagePhoto, index, setSelect, select }: ImageCard) {

    const [isSelected, setIsSelected] = useState(false);

    const handleSelect = () => {
        if (isSelected) {
            select[index] = 0;
        } else {
            select[index] = 1;
        }
        setSelect(select);
        setIsSelected(!isSelected);
        
    };

    return (
        <TouchableOpacity onPress={handleSelect}>
            <View style={styles.ImageContainer}>
                <Image source={imagePhoto} style={styles.cardContainer}/>
                {
                isSelected ? 
                <View style={{position: 'absolute', right: 0, bottom: 0}}>
                    <FontAwesomeIcon icon={faCheck} style={styles.checkIcon} size={36}/>
                </View>
                :
                <></>
                }
            </View>
        </TouchableOpacity>
    );
};