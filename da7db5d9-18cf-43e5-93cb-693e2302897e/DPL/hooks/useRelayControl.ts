
import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RelayState } from '@/types/bluetooth';

const RELAY_STATE_KEY = '@relay_state';
const EXPIRY_DATE_KEY = '@expiry_date';

export const useRelayControl = (sendCommand: (cmd: string) => Promise<boolean>) => {
  const [relayState, setRelayState] = useState<RelayState>({
    isOn: false,
    expiryDate: null,
    lastUpdated: new Date(),
  });

  const sendCommandRef = useRef(sendCommand);

  // Update ref when sendCommand changes
  useEffect(() => {
    sendCommandRef.current = sendCommand;
  }, [sendCommand]);

  // Load saved state on mount
  useEffect(() => {
    loadRelayState();
  }, []);

  const loadRelayState = async () => {
    try {
      const savedState = await AsyncStorage.getItem(RELAY_STATE_KEY);
      const savedExpiry = await AsyncStorage.getItem(EXPIRY_DATE_KEY);
      
      if (savedState) {
        const state = JSON.parse(savedState);
        const expiryDate = savedExpiry ? new Date(savedExpiry) : null;
        
        setRelayState({
          ...state,
          expiryDate,
          lastUpdated: new Date(state.lastUpdated),
        });
        console.log('Loaded relay state:', state);
      }
    } catch (error) {
      console.error('Error loading relay state:', error);
    }
  };

  const saveRelayState = async (state: RelayState) => {
    try {
      await AsyncStorage.setItem(RELAY_STATE_KEY, JSON.stringify({
        isOn: state.isOn,
        lastUpdated: state.lastUpdated.toISOString(),
      }));
      
      if (state.expiryDate) {
        await AsyncStorage.setItem(EXPIRY_DATE_KEY, state.expiryDate.toISOString());
      } else {
        await AsyncStorage.removeItem(EXPIRY_DATE_KEY);
      }
      
      console.log('Saved relay state:', state);
    } catch (error) {
      console.error('Error saving relay state:', error);
    }
  };

  const turnOff = useCallback(async (isAutomatic = false) => {
    console.log(isAutomatic ? 'Automatically turning relay OFF' : 'Turning relay OFF');
    const success = await sendCommandRef.current('OFF');
    
    if (success) {
      setRelayState(prevState => {
        const newState: RelayState = {
          isOn: false,
          expiryDate: prevState.expiryDate,
          lastUpdated: new Date(),
        };
        saveRelayState(newState);
        return newState;
      });
    }
    
    return success;
  }, []);

  const checkExpiryDate = useCallback(() => {
    setRelayState(prevState => {
      if (prevState.expiryDate && prevState.isOn) {
        const now = new Date();
        if (now >= prevState.expiryDate) {
          console.log('Expiry date reached, turning off relay');
          turnOff(true);
        }
      }
      return prevState;
    });
  }, [turnOff]);

  // Check expiry date every minute
  useEffect(() => {
    const interval = setInterval(() => {
      checkExpiryDate();
    }, 60000); // Check every minute

    // Also check immediately
    checkExpiryDate();

    return () => clearInterval(interval);
  }, [checkExpiryDate]);

  const turnOn = useCallback(async () => {
    console.log('Turning relay ON');
    const success = await sendCommandRef.current('ON');
    
    if (success) {
      setRelayState(prevState => {
        const newState: RelayState = {
          isOn: true,
          expiryDate: prevState.expiryDate,
          lastUpdated: new Date(),
        };
        saveRelayState(newState);
        return newState;
      });
    }
    
    return success;
  }, []);

  const setExpiryDate = useCallback(async (date: Date | null) => {
    console.log('Setting expiry date:', date);
    setRelayState(prevState => {
      const newState: RelayState = {
        ...prevState,
        expiryDate: date,
        lastUpdated: new Date(),
      };
      saveRelayState(newState);
      return newState;
    });
  }, []);

  return {
    relayState,
    turnOn,
    turnOff,
    setExpiryDate,
  };
};
