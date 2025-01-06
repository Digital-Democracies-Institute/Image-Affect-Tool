import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "./styles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { faGear } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useState } from "react";


interface IconButtonProps {
    iconName: string;
    open: boolean;
    handleOpen: () => void;
}

export default function IconButton({ iconName, open, handleOpen }: IconButtonProps) {
    useEffect(()=>{}, [open]);

    return (
        <View style={styles.iconContainer}>
            <TouchableOpacity onPress={handleOpen}>
                <FontAwesomeIcon size={22} color='white' icon={iconName === "faGear" ? faGear : faBars}/> 
            </TouchableOpacity>
        </View>        
    );
}