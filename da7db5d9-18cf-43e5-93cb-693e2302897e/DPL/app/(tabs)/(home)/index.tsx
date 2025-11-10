
import React from "react";
import { Stack } from "expo-router";
import { ScrollView, Pressable, StyleSheet, View, Text, Platform, Switch } from "react-native";
import { IconSymbol } from "@/components/IconSymbol";
import { useTheme } from "@react-navigation/native";
import { colors } from "@/styles/commonStyles";
import { useBluetooth } from "@/hooks/useBluetooth";
import { useRelayControl } from "@/hooks/useRelayControl";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";

export default function HomeScreen() {
  const theme = useTheme();
  const { 
    isEnabled,
    connection, 
    availableDevices, 
    pairedDevices,
    isScanning, 
    scanForDevices, 
    connectToDevice, 
    disconnect, 
    sendCommand,
    enableBluetooth 
  } = useBluetooth();
  const { relayState, turnOn, turnOff, setExpiryDate } = useRelayControl(sendCommand);
  
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [showTimePicker, setShowTimePicker] = React.useState(false);
  const [tempDate, setTempDate] = React.useState(new Date());

  const handleRelayToggle = async (value: boolean) => {
    try {
      if (Platform.OS === 'ios') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      
      if (value) {
        await turnOn();
      } else {
        await turnOff();
      }
    } catch (error) {
      console.error('Error toggling relay:', error);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'set' && selectedDate) {
        setTempDate(selectedDate);
        setShowTimePicker(true);
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (event.type === 'set' && selectedTime) {
      const finalDate = new Date(tempDate);
      finalDate.setHours(selectedTime.getHours());
      finalDate.setMinutes(selectedTime.getMinutes());
      setExpiryDate(finalDate);
    }
  };

  const handleIOSDateConfirm = () => {
    setShowDatePicker(false);
    setExpiryDate(tempDate);
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return 'Not set';
    try {
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const getTimeRemaining = () => {
    if (!relayState.expiryDate) return null;
    
    try {
      const now = new Date();
      const diff = relayState.expiryDate.getTime() - now.getTime();
      
      if (diff <= 0) return 'Expired';
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      if (days > 0) return `${days}d ${hours}h remaining`;
      if (hours > 0) return `${hours}h ${minutes}m remaining`;
      return `${minutes}m remaining`;
    } catch (error) {
      console.error('Error calculating time remaining:', error);
      return 'Error';
    }
  };

  const renderHeaderRight = () => (
    <Pressable
      onPress={() => {
        if (connection.isConnected) {
          disconnect();
        } else {
          scanForDevices();
        }
      }}
      style={styles.headerButtonContainer}
    >
      <IconSymbol 
        name={connection.isConnected ? "wifi" : "wifi.slash"} 
        color={connection.isConnected ? colors.secondary : colors.error} 
      />
    </Pressable>
  );

  return (
    <>
      {Platform.OS === 'ios' && (
        <Stack.Screen
          options={{
            title: "Relay Control",
            headerRight: renderHeaderRight,
          }}
        />
      )}
      <ScrollView 
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Bluetooth Status Banner */}
        {!isEnabled && (
          <View style={styles.warningBanner}>
            <IconSymbol name="exclamationmark.triangle.fill" color={colors.error} size={20} />
            <Text style={styles.warningBannerText}>Bluetooth is disabled</Text>
            <Pressable 
              style={styles.enableButton}
              onPress={enableBluetooth}
            >
              <Text style={styles.enableButtonText}>Enable</Text>
            </Pressable>
          </View>
        )}

        {/* Bluetooth Connection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="antenna.radiowaves.left.and.right" color={colors.primary} size={24} />
            <Text style={styles.cardTitle}>Bluetooth Connection</Text>
          </View>
          
          {connection.isConnected ? (
            <View style={styles.connectionInfo}>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: colors.secondary }]} />
                <Text style={styles.statusText}>Connected to {connection.device?.name || 'Unknown'}</Text>
              </View>
              <Text style={styles.deviceAddress}>{connection.device?.address || 'N/A'}</Text>
              <Pressable 
                style={[styles.button, styles.disconnectButton]}
                onPress={disconnect}
              >
                <Text style={styles.buttonText}>Disconnect</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.connectionInfo}>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: colors.error }]} />
                <Text style={styles.statusText}>Not Connected</Text>
              </View>
              
              {/* Paired Devices */}
              {pairedDevices.length > 0 && (
                <View style={styles.deviceList}>
                  <Text style={styles.deviceListTitle}>Paired Devices:</Text>
                  {pairedDevices.map((device) => (
                    <Pressable
                      key={device.id}
                      style={styles.deviceItem}
                      onPress={() => connectToDevice(device)}
                      disabled={connection.isConnecting}
                    >
                      <View style={styles.deviceInfo}>
                        <Text style={styles.deviceName}>{device.name || 'Unknown Device'}</Text>
                        <Text style={styles.deviceAddress}>{device.address}</Text>
                      </View>
                      {connection.isConnecting && connection.device?.address === device.address ? (
                        <Text style={styles.connectingText}>Connecting...</Text>
                      ) : (
                        <IconSymbol name="chevron.right" color={colors.textSecondary} size={20} />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
              
              <Pressable 
                style={[styles.button, styles.scanButton]}
                onPress={scanForDevices}
                disabled={isScanning || !isEnabled}
              >
                <IconSymbol name="magnifyingglass" color={colors.card} size={18} />
                <Text style={styles.buttonText}>
                  {isScanning ? 'Scanning...' : 'Scan for New Devices'}
                </Text>
              </Pressable>
              
              {/* Available Devices from Scan */}
              {availableDevices.length > 0 && (
                <View style={styles.deviceList}>
                  <Text style={styles.deviceListTitle}>Available Devices:</Text>
                  {availableDevices.map((device) => (
                    <Pressable
                      key={device.id}
                      style={styles.deviceItem}
                      onPress={() => connectToDevice(device)}
                      disabled={connection.isConnecting}
                    >
                      <View style={styles.deviceInfo}>
                        <Text style={styles.deviceName}>{device.name || 'Unknown Device'}</Text>
                        <Text style={styles.deviceAddress}>{device.address}</Text>
                      </View>
                      {connection.isConnecting && connection.device?.address === device.address ? (
                        <Text style={styles.connectingText}>Connecting...</Text>
                      ) : (
                        <IconSymbol name="chevron.right" color={colors.textSecondary} size={20} />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Relay Control Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="bolt.fill" color={colors.accent} size={24} />
            <Text style={styles.cardTitle}>Relay Control</Text>
          </View>
          
          <View style={styles.relayControl}>
            <View style={styles.relayStatusContainer}>
              <View style={[
                styles.relayStatusCircle,
                { backgroundColor: relayState.isOn ? colors.secondary : colors.error }
              ]}>
                <IconSymbol 
                  name={relayState.isOn ? "power" : "power"} 
                  color={colors.card} 
                  size={48} 
                />
              </View>
              <Text style={styles.relayStatusText}>
                Power is {relayState.isOn ? 'ON' : 'OFF'}
              </Text>
            </View>
            
            <View style={styles.toggleContainer}>
              <Text style={styles.toggleLabel}>Power Control</Text>
              <Switch
                value={relayState.isOn}
                onValueChange={handleRelayToggle}
                trackColor={{ false: colors.border, true: colors.secondary }}
                thumbColor={colors.card}
                disabled={!connection.isConnected}
              />
            </View>
            
            {!connection.isConnected && (
              <Text style={styles.warningText}>
                Connect to Bluetooth device to control relay
              </Text>
            )}
          </View>
        </View>

        {/* Expiry Date Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="clock.fill" color={colors.primary} size={24} />
            <Text style={styles.cardTitle}>Auto Power-Off</Text>
          </View>
          
          <View style={styles.expiryControl}>
            <Text style={styles.expiryLabel}>Expiry Date & Time:</Text>
            <Text style={styles.expiryValue}>{formatDateTime(relayState.expiryDate)}</Text>
            
            {relayState.expiryDate && (
              <View style={styles.timeRemainingContainer}>
                <Text style={styles.timeRemainingLabel}>Time Remaining:</Text>
                <Text style={[
                  styles.timeRemainingValue,
                  { color: getTimeRemaining() === 'Expired' ? colors.error : colors.secondary }
                ]}>
                  {getTimeRemaining()}
                </Text>
              </View>
            )}
            
            <View style={styles.expiryButtons}>
              <Pressable 
                style={[styles.button, styles.setDateButton]}
                onPress={() => {
                  setTempDate(relayState.expiryDate || new Date());
                  setShowDatePicker(true);
                }}
              >
                <IconSymbol name="calendar" color={colors.card} size={18} />
                <Text style={styles.buttonText}>Set Date & Time</Text>
              </Pressable>
              
              {relayState.expiryDate && (
                <Pressable 
                  style={[styles.button, styles.clearDateButton]}
                  onPress={() => setExpiryDate(null)}
                >
                  <IconSymbol name="xmark" color={colors.error} size={18} />
                  <Text style={[styles.buttonText, { color: colors.error }]}>Clear</Text>
                </Pressable>
              )}
            </View>
            
            <Text style={styles.infoText}>
              The relay will automatically turn off when the expiry date is reached.
            </Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={[styles.card, styles.infoCard]}>
          <View style={styles.cardHeader}>
            <IconSymbol name="info.circle.fill" color={colors.accent} size={24} />
            <Text style={styles.cardTitle}>Setup Instructions</Text>
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>1. Hardware Setup:</Text>
            </Text>
            <Text style={styles.infoText}>
              - Connect HC-05 Bluetooth module to your microcontroller
            </Text>
            <Text style={styles.infoText}>
              - Connect CW-019 relay module to control circuit
            </Text>
            <Text style={styles.infoText}>
              - Connect DS3231 RTC module for time tracking
            </Text>
            <Text style={styles.infoText}> </Text>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>2. Pairing:</Text>
            </Text>
            <Text style={styles.infoText}>
              - Go to your phone&apos;s Bluetooth settings
            </Text>
            <Text style={styles.infoText}>
              - Pair with HC-05 (default PIN: 1234 or 0000)
            </Text>
            <Text style={styles.infoText}> </Text>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>3. Commands:</Text>
            </Text>
            <Text style={styles.infoText}>
              - &apos;ON\n&apos; - Turn relay ON
            </Text>
            <Text style={styles.infoText}>
              - &apos;OFF\n&apos; - Turn relay OFF
            </Text>
            <Text style={styles.infoText}> </Text>
            <Text style={styles.infoText}>
              <Text style={styles.boldText}>Note:</Text> This app requires a development build (not Expo Go) to use real Bluetooth functionality.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Date/Time Pickers */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <View style={styles.pickerModal}>
            <View style={styles.pickerContainer}>
              <View style={styles.pickerHeader}>
                <Pressable onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.pickerCancel}>Cancel</Text>
                </Pressable>
                <Text style={styles.pickerTitle}>Set Expiry Date & Time</Text>
                <Pressable onPress={handleIOSDateConfirm}>
                  <Text style={styles.pickerDone}>Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={tempDate}
                mode="datetime"
                display="spinner"
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            </View>
          </View>
        ) : (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )
      )}

      {showTimePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempDate}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: Platform.OS !== 'ios' ? 100 : 16,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  warningBannerText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.error,
  },
  enableButton: {
    backgroundColor: colors.error,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  enableButtonText: {
    color: colors.card,
    fontWeight: '600',
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 12,
  },
  connectionInfo: {
    gap: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  deviceAddress: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    gap: 8,
    marginTop: 8,
  },
  disconnectButton: {
    backgroundColor: colors.error,
  },
  scanButton: {
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.card,
  },
  deviceList: {
    marginTop: 16,
  },
  deviceListTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  connectingText: {
    fontSize: 14,
    color: colors.primary,
    fontStyle: 'italic',
  },
  relayControl: {
    alignItems: 'center',
    gap: 16,
  },
  relayStatusContainer: {
    alignItems: 'center',
    gap: 12,
  },
  relayStatusCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
    elevation: 5,
  },
  relayStatusText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: 16,
    backgroundColor: colors.background,
    borderRadius: 10,
  },
  toggleLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  warningText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  expiryControl: {
    gap: 12,
  },
  expiryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  expiryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    padding: 12,
    backgroundColor: colors.highlight,
    borderRadius: 8,
    textAlign: 'center',
  },
  timeRemainingContainer: {
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeRemainingLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  timeRemainingValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  expiryButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  setDateButton: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  clearDateButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.error,
  },
  infoCard: {
    backgroundColor: colors.highlight,
  },
  infoContent: {
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  boldText: {
    fontWeight: '700',
    fontSize: 15,
  },
  headerButtonContainer: {
    padding: 8,
  },
  pickerModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerContainer: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  pickerCancel: {
    fontSize: 16,
    color: colors.error,
  },
  pickerDone: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
});
