
export interface BluetoothDevice {
  id: string;
  name: string;
  address: string;
  bonded?: boolean;
}

export interface RelayState {
  isOn: boolean;
  expiryDate: Date | null;
  lastUpdated: Date;
}

export interface BluetoothConnection {
  device: BluetoothDevice | null;
  isConnected: boolean;
  isConnecting: boolean;
}
