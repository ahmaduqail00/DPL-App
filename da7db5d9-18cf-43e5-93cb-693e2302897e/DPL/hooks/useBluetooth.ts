
import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Alert, PermissionsAndroid } from 'react-native';
import RNBluetoothClassic, {
  BluetoothDevice,
  BluetoothEventSubscription,
} from 'react-native-bluetooth-classic';

const STORAGE_KEY = '@bluetooth_device';

export const useBluetooth = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [connection, setConnection] = useState<{
    device: BluetoothDevice | null;
    isConnected: boolean;
    isConnecting: boolean;
  }>({
    device: null,
    isConnected: false,
    isConnecting: false,
  });

  const [availableDevices, setAvailableDevices] = useState<BluetoothDevice[]>([]);
  const [pairedDevices, setPairedDevices] = useState<BluetoothDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const subscriptionRef = useRef<BluetoothEventSubscription | null>(null);

  // Check Bluetooth status on mount
  useEffect(() => {
    checkBluetoothEnabled();
    loadSavedDevice();
    loadPairedDevices();
  }, []);

  // Monitor Bluetooth state changes
  useEffect(() => {
    const setupSubscription = async () => {
      try {
        const subscription = RNBluetoothClassic.onBluetoothEnabled((enabled) => {
          console.log('Bluetooth enabled state changed:', enabled);
          setIsEnabled(enabled);
        });
        subscriptionRef.current = subscription;
      } catch (error) {
        console.error('Error setting up Bluetooth subscription:', error);
      }
    };

    setupSubscription();

    return () => {
      if (subscriptionRef.current) {
        try {
          subscriptionRef.current.remove();
        } catch (error) {
          console.error('Error removing Bluetooth subscription:', error);
        }
      }
    };
  }, []);

  const checkBluetoothEnabled = async () => {
    try {
      const enabled = await RNBluetoothClassic.isBluetoothEnabled();
      setIsEnabled(enabled);
      console.log('Bluetooth enabled:', enabled);
      return enabled;
    } catch (error) {
      console.error('Error checking Bluetooth status:', error);
      return false;
    }
  };

  const enableBluetooth = async () => {
    try {
      if (Platform.OS === 'android') {
        const enabled = await RNBluetoothClassic.requestBluetoothEnabled();
        setIsEnabled(enabled);
        return enabled;
      }
      Alert.alert('Enable Bluetooth', 'Please enable Bluetooth in Settings');
      return false;
    } catch (error) {
      console.error('Error enabling Bluetooth:', error);
      Alert.alert('Error', 'Failed to enable Bluetooth');
      return false;
    }
  };

  const loadSavedDevice = async () => {
    try {
      const savedDevice = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedDevice) {
        const device = JSON.parse(savedDevice);
        setConnection(prev => ({ ...prev, device }));
        console.log('Loaded saved device:', device);
      }
    } catch (error) {
      console.error('Error loading saved device:', error);
    }
  };

  const saveDevice = async (device: BluetoothDevice) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(device));
      console.log('Device saved:', device);
    } catch (error) {
      console.error('Error saving device:', error);
    }
  };

  const loadPairedDevices = async () => {
    try {
      const devices = await RNBluetoothClassic.getBondedDevices();
      setPairedDevices(devices);
      console.log('Paired devices:', devices);
    } catch (error) {
      console.error('Error loading paired devices:', error);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 31) {
          // Android 12+ requires these permissions
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);
          
          const allGranted = Object.values(granted).every(
            val => val === PermissionsAndroid.RESULTS.GRANTED
          );
          
          if (!allGranted) {
            Alert.alert(
              'Permissions Required',
              'Bluetooth and location permissions are required to scan for devices'
            );
            return false;
          }
        } else if (Platform.Version >= 23) {
          // Android 6-11 requires location permission
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert(
              'Permission Required',
              'Location permission is required to scan for Bluetooth devices'
            );
            return false;
          }
        }
      } catch (error) {
        console.error('Error requesting permissions:', error);
        return false;
      }
    }
    return true;
  };

  const scanForDevices = useCallback(async () => {
    // Check if Bluetooth is enabled
    const enabled = await checkBluetoothEnabled();
    if (!enabled) {
      Alert.alert(
        'Bluetooth Disabled',
        'Please enable Bluetooth to scan for devices',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Enable', onPress: enableBluetooth },
        ]
      );
      return;
    }

    // Request permissions
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    console.log('Starting Bluetooth scan...');
    setIsScanning(true);
    setAvailableDevices([]);

    try {
      // Start discovery
      const devices = await RNBluetoothClassic.startDiscovery();
      console.log('Found devices:', devices);
      setAvailableDevices(devices);
      
      if (devices.length === 0) {
        Alert.alert(
          'No Devices Found',
          'Make sure your HC-05 module is powered on and in pairing mode'
        );
      }
    } catch (error) {
      console.error('Error scanning for devices:', error);
      Alert.alert('Scan Error', 'Failed to scan for Bluetooth devices');
    } finally {
      setIsScanning(false);
    }
  }, []);

  const stopScan = useCallback(async () => {
    try {
      await RNBluetoothClassic.cancelDiscovery();
      setIsScanning(false);
      console.log('Scan stopped');
    } catch (error) {
      console.error('Error stopping scan:', error);
    }
  }, []);

  const connectToDevice = useCallback(async (device: BluetoothDevice) => {
    console.log('Connecting to device:', device.name || device.address);
    setConnection(prev => ({ ...prev, isConnecting: true, device }));

    try {
      // Check if already connected
      const connectedDevices = await RNBluetoothClassic.getConnectedDevices();
      const alreadyConnected = connectedDevices.find(d => d.address === device.address);
      
      if (alreadyConnected) {
        console.log('Already connected to device');
        setConnection({ device: alreadyConnected, isConnected: true, isConnecting: false });
        await saveDevice(alreadyConnected);
        Alert.alert('Connected', `Already connected to ${alreadyConnected.name || alreadyConnected.address}`);
        return;
      }

      // Connect to device
      const connected = await device.connect();
      
      if (connected) {
        setConnection({ device, isConnected: true, isConnecting: false });
        await saveDevice(device);
        console.log('Successfully connected to:', device.name || device.address);
        Alert.alert('Connected', `Connected to ${device.name || device.address}`);
      } else {
        throw new Error('Connection failed');
      }
    } catch (error) {
      console.error('Connection Error:', error);
      Alert.alert(
        'Connection Failed',
        `Failed to connect to ${device.name || device.address}. Make sure the device is powered on and in range.`
      );
      setConnection(prev => ({ ...prev, isConnecting: false }));
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (!connection.device) {
      console.log('No device to disconnect');
      return;
    }
    
    try {
      await connection.device.disconnect();
      setConnection({ device: null, isConnected: false, isConnecting: false });
      console.log('Disconnected from device');
      Alert.alert('Disconnected', 'Bluetooth device disconnected');
    } catch (error) {
      console.error('Error disconnecting:', error);
      // Even if disconnect fails, update state
      setConnection({ device: null, isConnected: false, isConnecting: false });
      Alert.alert('Disconnect Error', 'Failed to disconnect device properly, but connection state has been reset');
    }
  }, [connection.device]);

  const sendCommand = useCallback(
    async (command: string) => {
      if (!connection.isConnected || !connection.device) {
        console.log('Cannot send command: Not connected');
        Alert.alert('Not Connected', 'Please connect to a Bluetooth device first');
        return false;
      }

      try {
        // Add newline character for proper serial communication
        const commandWithNewline = `${command}\n`;
        console.log('Sending command:', command);
        
        const success = await connection.device.write(commandWithNewline);
        
        if (success) {
          console.log('Command sent successfully:', command);
          return true;
        } else {
          throw new Error('Write failed');
        }
      } catch (error) {
        console.error('Error sending command:', error);
        Alert.alert('Command Error', `Failed to send command: ${command}`);
        return false;
      }
    },
    [connection.isConnected, connection.device],
  );

  return {
    isEnabled,
    connection,
    availableDevices,
    pairedDevices,
    isScanning,
    scanForDevices,
    stopScan,
    connectToDevice,
    disconnect,
    sendCommand,
    enableBluetooth,
    checkBluetoothEnabled,
  };
};
