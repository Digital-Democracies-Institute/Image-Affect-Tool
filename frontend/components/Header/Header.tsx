import { SafeAreaView, TouchableOpacity } from "react-native";
import IconButton from "../IconButton/IconButton";
import { styles } from "./styles";
import { useEffect, useState } from 'react';
import DropDown from '@/components/DropDown/DropDown';
import SettingsDropDown from '@/components/SettingsDropDown/SettingsDropDown';

export default function Header() {
    const [openDropdown, setOpenDropdown] = useState(false);
    const [openSettings, setOpenSettings] = useState(false);
    const [openFocus, setOpenFocus] = useState(false);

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
            <IconButton iconName='faGear' open={openSettings} handleOpen={handleOpenSetting} />
            { openFocus ? 
                <TouchableOpacity onPress={handleFocus} style={styles.focus}/>
                :
                <></>
            }      
        </SafeAreaView> 
    );
}