import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView
} from 'react-native';

export default function LoginScreen({ onLogin, onSwitchToSignup }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');

    const users = global.__ANALYZER_USERS__ || [];
    const found = users.find(
      u => u.username === username && u.password === password
    );

    if (found) {
      onLogin({ username: found.username, email: found.email || '' });
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.appName}>Budget Analyzer</Text>
        <Text style={styles.subtitle}>Track • Save • Grow</Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back 👋</Text>

        {/* Username */}
        <Text style={styles.label}>Username</Text>
        <TextInput
          placeholder="Enter username"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>
        <View style={styles.passRow}>
          <TextInput
            placeholder="Enter password"
            secureTextEntry={!showPass}
            value={password}
            onChangeText={setPassword}
            style={[styles.input, { flex: 1, marginTop: 0, borderWidth: 0 }]}
          />
          <TouchableOpacity onPress={() => setShowPass(!showPass)}>
            <Text style={styles.show}>{showPass ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Login Button */}
        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        {/* Switch */}
        <View style={styles.switchRow}>
          <Text style={styles.muted}>Don’t have an account?</Text>
          <Text style={styles.link} onPress={onSwitchToSignup}>
            {' '}Sign up
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#dcefe0', // soft green background
    justifyContent: 'center',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#234d2f',
  },

  subtitle: {
    fontSize: 14,
    color: '#234d2f',
    opacity: 0.6,
    marginTop: 4,
  },

  card: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 18,

    // shadow
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#234d2f',
    marginBottom: 18,
    textAlign: 'center',
  },

  label: {
    marginTop: 10,
    marginBottom: 4,
    fontSize: 13,
    color: '#234d2f',
    fontWeight: '500',
  },

  input: {
    borderWidth: 1,
    borderColor: '#dcefe0',
    padding: 12,
    borderRadius: 10,
    marginTop: 6,
    backgroundColor: '#f9fffb',
  },

  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dcefe0',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop: 6,
    backgroundColor: '#f9fffb',
  },

  show: {
    color: '#7fcf8f',
    fontWeight: '600',
  },

  btn: {
    backgroundColor: '#7fcf8f',
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
    alignItems: 'center',
  },

  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },

  muted: {
    color: '#6b6b6b',
  },

  link: {
    color: '#7fcf8f',
    fontWeight: '600',
  },

  error: {
    color: '#b00020',
    marginTop: 8,
  },
});
