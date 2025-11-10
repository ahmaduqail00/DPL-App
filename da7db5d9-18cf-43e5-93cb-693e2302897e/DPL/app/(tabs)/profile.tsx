
import { IconSymbol } from "@/components/IconSymbol";
import { View, Text, StyleSheet, ScrollView, Platform, Pressable, Linking, Alert } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/styles/commonStyles";

export default function ProfileScreen() {
  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open link');
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <IconSymbol name="bolt.fill" color={colors.card} size={48} />
          </View>
          <Text style={styles.title}>Relay Control App</Text>
          <Text style={styles.subtitle}>Version 1.0.0</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="info.circle.fill" color={colors.primary} size={24} />
            <Text style={styles.cardTitle}>About</Text>
          </View>
          <Text style={styles.cardText}>
            This app allows you to control a CW-019 relay module via Bluetooth (HC-05) 
            and set automatic power-off based on an expiry date using DS3231 RTC.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="wrench.and.screwdriver.fill" color={colors.accent} size={24} />
            <Text style={styles.cardTitle}>Hardware Requirements</Text>
          </View>
          <View style={styles.requirementsList}>
            <View style={styles.requirementItem}>
              <View style={styles.bullet} />
              <Text style={styles.cardText}>CW-019 Relay Module</Text>
            </View>
            <View style={styles.requirementItem}>
              <View style={styles.bullet} />
              <Text style={styles.cardText}>HC-05 Bluetooth Module</Text>
            </View>
            <View style={styles.requirementItem}>
              <View style={styles.bullet} />
              <Text style={styles.cardText}>DS3231 RTC Module</Text>
            </View>
            <View style={styles.requirementItem}>
              <View style={styles.bullet} />
              <Text style={styles.cardText}>Arduino or compatible microcontroller</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="terminal.fill" color={colors.secondary} size={24} />
            <Text style={styles.cardTitle}>Setup Instructions</Text>
          </View>
          <View style={styles.instructionsList}>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>1.</Text>
              <Text style={styles.cardText}>
                Connect the HC-05 module to your microcontroller
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>2.</Text>
              <Text style={styles.cardText}>
                Connect the CW-019 relay module to control your device
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>3.</Text>
              <Text style={styles.cardText}>
                Connect the DS3231 RTC module for time tracking
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>4.</Text>
              <Text style={styles.cardText}>
                Program your microcontroller to listen for &apos;ON&apos; and &apos;OFF&apos; commands
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>5.</Text>
              <Text style={styles.cardText}>
                Pair the HC-05 module with your phone via Bluetooth settings
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>6.</Text>
              <Text style={styles.cardText}>
                Open this app and scan for devices to connect
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="exclamationmark.triangle.fill" color={colors.error} size={24} />
            <Text style={styles.cardTitle}>Important Notes</Text>
          </View>
          <View style={styles.notesList}>
            <View style={styles.noteItem}>
              <View style={[styles.bullet, { backgroundColor: colors.error }]} />
              <Text style={styles.cardText}>
                This app requires a development build to use actual Bluetooth functionality
              </Text>
            </View>
            <View style={styles.noteItem}>
              <View style={[styles.bullet, { backgroundColor: colors.error }]} />
              <Text style={styles.cardText}>
                Make sure your HC-05 module is properly paired before connecting
              </Text>
            </View>
            <View style={styles.noteItem}>
              <View style={[styles.bullet, { backgroundColor: colors.error }]} />
              <Text style={styles.cardText}>
                The app checks expiry date every minute when running
              </Text>
            </View>
            <View style={styles.noteItem}>
              <View style={[styles.bullet, { backgroundColor: colors.error }]} />
              <Text style={styles.cardText}>
                For production use, implement background task handling
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <IconSymbol name="book.fill" color={colors.primary} size={24} />
            <Text style={styles.cardTitle}>Resources</Text>
          </View>
          <Pressable 
            style={styles.linkButton}
            onPress={() => handleOpenLink('https://docs.expo.dev')}
          >
            <IconSymbol name="link" color={colors.primary} size={20} />
            <Text style={styles.linkText}>Expo Documentation</Text>
            <IconSymbol name="chevron.right" color={colors.textSecondary} size={16} />
          </Pressable>
          <Pressable 
            style={styles.linkButton}
            onPress={() => handleOpenLink('https://github.com/kenjdavidson/react-native-bluetooth-classic')}
          >
            <IconSymbol name="link" color={colors.primary} size={20} />
            <Text style={styles.linkText}>Bluetooth Classic Library</Text>
            <IconSymbol name="chevron.right" color={colors.textSecondary} size={16} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Built with React Native & Expo
          </Text>
          <Text style={styles.footerText}>
            © 2024 Relay Control App
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: Platform.OS !== 'ios' ? 100 : 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 20,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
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
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 12,
  },
  cardText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    flex: 1,
  },
  requirementsList: {
    gap: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 7,
  },
  instructionsList: {
    gap: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  instructionNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    width: 24,
  },
  notesList: {
    gap: 12,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginTop: 8,
    gap: 12,
  },
  linkText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
    gap: 4,
  },
  footerText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
