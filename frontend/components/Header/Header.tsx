// dependencies
import { SafeAreaView, TouchableOpacity, Text, View } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faArrowTurnDown } from "@fortawesome/free-solid-svg-icons";
import IconButton from "../IconButton/IconButton";
import { useEffect, useState } from 'react';
import { useRouter } from "expo-router";
import { styles } from "./styles";

// components
import SettingsDropDown from '@/components/SettingsDropDown/SettingsDropDown';
import DropDown from '@/components/DropDown/DropDown';

interface Header {
    date?: string;
}

export default function Header({ date = "" }: Header) {
    const [openDropdown, setOpenDropdown] = useState(false);
    const [openSettings, setOpenSettings] = useState(false);
    const [openFocus, setOpenFocus] = useState(false);

    const router = useRouter();

    useEffect(() => {}, [openFocus])

    const handleFocus = () => {
        setOpenFocus(!openFocus);
        if (openDropdown) {
            setOpenDropdown(!openDropdown);
        } else {
            setOpenSettings(!openSettings);
        }
    }

    const handleOpenDropdown = () => {
        setOpenDropdown(!openDropdown);
        setOpenFocus(!openFocus);
    }

    const handleOpenSetting = () => {
        setOpenSettings(!openSettings);
        setOpenFocus(!openFocus);        
    }

    return (
        <SafeAreaView style={styles.headerContainer}>
            {
                openDropdown ?
                <DropDown /> :
                <></>
            }
            { 
                openSettings ? 
                <SettingsDropDown /> :
                <></>
            }
            <IconButton iconName='faBars' open={openDropdown} handleOpen={handleOpenDropdown} />
            { date !== "" ? 
                <View style={styles.dateContainer}>
                    <Text style={styles.date}>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
                    <TouchableOpacity onPress={() => {router.back()}}>
                        <FontAwesomeIcon icon={faArrowTurnDown} color={'white'} size={18} style={{ transform: [ { rotateZ: "90deg" }]}} />
                    </TouchableOpacity>                    
                </View>                
                :
                <></>
            }
            <IconButton iconName='faGear' open={openSettings} handleOpen={handleOpenSetting} />
            { openFocus ? 
                <TouchableOpacity onPress={handleFocus} style={styles.focus}/>
                :
                <></>
            }      
        </SafeAreaView> 
    );
}