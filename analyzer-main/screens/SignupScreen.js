import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView
} from 'react-native';

export default function SignupScreen({ onSignup, onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');

    if (!email || !username || !password) {
      setError('Fill all fields');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    const users = global.__ANALYZER_USERS__ || [];

    if (users.find(u => u.username === username)) {
      setError('Username already exists');
      return;
    }

    const newUser = { email, username, password };
    users.push(newUser);
    global.__ANALYZER_USERS__ = users;

    onSignup({ username, email });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ justifyContent: 'center', flex: 1 }}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appName}>Budget Analyzer</Text>
          <Text style={styles.subtitle}>Create your account</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Sign Up ✨</Text>

          {/* Email */}
          <Text style={styles.label}>Email</Text>
          <TextInput
            placeholder="example@mail.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            style={styles.input}
          />

          {/* Username */}
          <Text style={styles.label}>Username</Text>
          <TextInput
            placeholder="Choose username"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
          />

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.passRow}>
            <TextInput
              secureTextEntry={!showPass}
              value={password}
              onChangeText={setPassword}
              placeholder="Create password"
              style={[styles.input, { flex: 1, borderWidth: 0, marginTop: 0 }]}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Text style={styles.show}>{showPass ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>

          {/* Confirm */}
          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.passRow}>
            <TextInput
              secureTextEntry={!showConfirm}
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Re-enter password"
              style={[styles.input, { flex: 1, borderWidth: 0, marginTop: 0 }]}
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
              <Text style={styles.show}>{showConfirm ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {/* Button */}
          <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
            <Text style={styles.btnText}>Create Account</Text>
          </TouchableOpacity>

          {/* Switch */}
          <View style={styles.switchRow}>
            <Text style={styles.muted}>Already have an account?</Text>
            <Text style={styles.link} onPress={onSwitchToLogin}>
              {' '}Login
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#dcefe0',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 25,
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
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#234d2f',
    textAlign: 'center',
    marginBottom: 18,
  },

  label: {
    fontSize: 13,
    marginTop: 10,
    marginBottom: 4,
    color: '#234d2f',
    fontWeight: '500',
  },

  input: {
    borderWidth: 1,
    borderColor: '#dcefe0',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f9fffb',
    marginTop: 6,
  },

  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dcefe0',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#f9fffb',
    marginTop: 6,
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
