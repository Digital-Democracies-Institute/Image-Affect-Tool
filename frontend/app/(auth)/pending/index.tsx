import { View, Text } from 'react-native';
import InputField from '@/components/InputField/InputField';
import Button from '@/components/Button/Button';
import { useState } from 'react';
import { styles } from './styles';
import { Link } from 'expo-router';

export default function HomeScreen() {
  const [email, setEmail] = useState('');
  const handleReset = () => {
    console.log("Reset");
  }
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Account Pending Approval</Text>
      <View style={styles.textContainer}>
            <Text style={styles.text}>Thank you for registering!</Text>
            <Text style={styles.text}>Your account is currently pending approval as our tool is in an invite-only beta phase.</Text>
            <Text style={styles.text}>We will review your request and notify you once your account has been activated.</Text>
        </View>
      <View style={styles.buttonContainer}>
        <View style={styles.linkContainer}>
          <Link style={styles.link} replace href='/signin'>Back</Link>
          <Link style={styles.link} replace href='/testpage'>Contact Us</Link>
        </View>        
      </View>   
    </View>
  );
}