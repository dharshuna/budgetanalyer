import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text } from 'react-native';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import HomeScreen from './screens/HomeScreen';
import AddressExpenses from './screens/AddressExpenses';
import PlannerScreen from './screens/PlannerScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import AchievementScreen from './screens/AchievementScreen';
import SettingsScreen from './screens/SettingsScreen';
import AIMentorScreen from './screens/AIMentorScreen';
import CashWalletScreen from './screens/CashWalletScreen';

export default function App() {
  const [view, setView] = useState('login'); // 'login' | 'signup' | 'home' | other page keys
  const [user, setUser] = useState(null);

  const handleLogin = (u) => {
    setUser(u);
    setView('home');
  };

  const handleSignup = (u) => {
    setUser(u);
    setView('home');
  };

  const handleSignOut = () => {
    setUser(null);
    setView('login');
  };

  const navigateTo = (key) => {
    setView(key);
  };

  return (
    <View style={styles.container}>
      {view === 'login' && (
        <LoginScreen onLogin={handleLogin} onSwitchToSignup={() => setView('signup')} />
      )}
      {view === 'signup' && (
        <SignupScreen onSignup={handleSignup} onSwitchToLogin={() => setView('login')} />
      )}
      {view === 'home' && user && (
        <HomeScreen user={user} onNavigate={navigateTo} onSignOut={handleSignOut} />
      )}
      {view === 'address' && (
        <AddressExpenses onBack={() => setView('home')} />
      )}
      {view === 'cash' && (
        <CashWalletScreen onBack={() => setView('home')} />
      )}
      {view === 'planner' && (
        <PlannerScreen onBack={() => setView('home')} />
      )}
      {view === 'analytics' && (
        <AnalyticsScreen onBack={() => setView('home')} />
      )}
      {view === 'achievement' && (
        <AchievementScreen onBack={() => setView('home')} />
      )}
      {view === 'settings' && (
        <SettingsScreen onBack={() => setView('home')} />
      )}
      {view === 'ai' && (
        <AIMentorScreen onBack={() => setView('home')} />
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e8f7ef',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    padding: 0,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  welcome: {
    fontSize: 20,
    fontWeight: '600',
    color: '#234d2f',
  },
  muted: { marginTop: 8, color: '#6b6b6b' },
  signout: { marginTop: 16, color: '#22863a', fontWeight: '600' },
});
