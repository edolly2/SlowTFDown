import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import * as Audio from 'expo-av';

const App = () => {
  const [speedLimit, setSpeedLimit] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);

  useEffect(() => {
    // Request location permission
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need your location to track speed, goof!');
        return;
      }
      const locationSubscription = Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 500,
        },
        (location) => {
          setCurrentSpeed(location.coords.speed * 2.23694); // Convert m/s to mph
        }
      );

      return () => locationSubscription.remove();
    })();
  }, []);

  const setAlert = async () => {
    if (currentSpeed === speedLimit) {
      Alert.alert('You hit you target speed!', `You are driving at ${speedLimit}mph`);
      playAlertSound();
    } else if (currentSpeed > speedLimit) {
      Alert.alert('Slow the fuck down', `Exceeding target speed! Current speed: ${currentSpeed}mph`);
      playAlertSound();
    }
  };

   const playAlertSound = async () => {
    const soundObject = new Audio.Sound();

    try {
      await soundObject.loadAsync(require('./assets/alert.mp3'));
      await soundObject.playAsync();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Eric here to remind you to slow the FUCK down!</Text>
      <TextInput
        style={styles.input}
        value={speedLimit.toString()}
        onChangeText={(text) => setSpeedLimit(parseInt(text))}
        keyboardType="numeric"
        placeholder="Set Speed Limit (mph)"
      />
      <Button title="Check Speed" onPress={setAlert} />
      <Text style={styles.speed}>Current Speed: {currentSpeed.toFixed(2)} mph</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
  },
  speed: {
    fontSize: 20,
    marginTop: 20,
  },
});

export default App;