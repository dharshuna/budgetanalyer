import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
  Platform
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ onBack, onSignOut }) {

  /* ---------------- ACTIONS ---------------- */

  async function clearExpenses() {
    await AsyncStorage.removeItem('expo_expenses');
    Alert.alert('Expenses cleared');
  }

  async function clearWallet() {
    await AsyncStorage.removeItem('expo_cash');
    Alert.alert('Wallet cleared');
  }

  async function clearPlanner() {
    await AsyncStorage.removeItem('planner_data');
    Alert.alert('Planner reset');
  }

  async function resetAll() {
    Alert.alert(
      'Reset Everything',
      'This will delete ALL app data permanently.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('All data cleared');
          }
        }
      ]
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >

      {/* ✅ SAFE TOP SPACE (NO LIBRARY NEEDED) */}
      <View style={{ height: Platform.OS === 'android' ? StatusBar.currentHeight : 40 }} />

      {/* HEADER */}
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Settings</Text>


      {/* PROFILE */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile</Text>
        <Text style={styles.note}>Budget Analyzer App</Text>
      </View>


      {/* DATA MANAGEMENT */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Management</Text>

        <TouchableOpacity style={styles.row} onPress={clearExpenses}>
          <Text style={styles.rowText}>Clear Expenses</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={clearWallet}>
          <Text style={styles.rowText}>Clear Wallet</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={clearPlanner}>
          <Text style={styles.rowText}>Reset Planner</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.row, styles.danger]} onPress={resetAll}>
          <Text style={[styles.rowText, { color: '#ff6b6b' }]}>
            Reset Everything
          </Text>
        </TouchableOpacity>
      </View>


      {/* ABOUT */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>About</Text>
        <Text style={styles.note}>Version 1.0</Text>
        <Text style={styles.note}>Track • Plan • Save smarter</Text>
      </View>


      {/* SIGN OUT */}
      {onSignOut && (
        <TouchableOpacity style={styles.signOut} onPress={onSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      )}

    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#e8f7ef',
    paddingHorizontal: 16
  },

  back: {
    fontWeight: '700',
    color: '#234d2f',
    marginBottom: 6
  },

  title: {
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 18,
    color: '#234d2f'
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 4
  },

  cardTitle: {
    fontWeight: '800',
    marginBottom: 12,
    color: '#234d2f'
  },

  row: {
    paddingVertical: 12
  },

  rowText: {
    fontSize: 15,
    color: '#234d2f'
  },

  note: {
    color: '#6b6b6b'
  },

  danger: {
    borderTopWidth: 1,
    borderColor: '#f0f0f0',
    marginTop: 8
  },

  signOut: {
    backgroundColor: '#234d2f',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10
  },

  signOutText: {
    color: '#fff',
    fontWeight: '900'
  }

});
