import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CashWalletScreen({ onBack }) {

  const [cashList, setCashList] = useState([]);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [spendAmount, setSpendAmount] = useState('');
  const [spendCategory, setSpendCategory] = useState('');

  const balance = cashList.reduce((sum, item) => sum + item.amount, 0);

  useEffect(() => {
    loadCash();
  }, []);

  /* ---------------- LOAD ---------------- */

  const loadCash = async () => {
    const raw = await AsyncStorage.getItem('expo_cash');
    const arr = raw ? JSON.parse(raw) : [];
    setCashList(arr);
  };

  /* ---------------- ACTIONS ---------------- */

  const addWithdraw = async () => {
    const amt = parseFloat(withdrawAmount);

    if (!amt || amt <= 0)
      return Alert.alert('Enter valid amount');

    const item = {
      id: Date.now().toString(),
      type: 'withdraw',
      amount: amt,
      date: new Date().toISOString()
    };

    const next = [item, ...cashList];

    await AsyncStorage.setItem('expo_cash', JSON.stringify(next));
    setCashList(next);
    setWithdrawAmount('');
  };

  const addSpend = async () => {
    const amt = parseFloat(spendAmount);

    if (!amt || amt <= 0)
      return Alert.alert('Enter valid amount');

    if (!spendCategory.trim())
      return Alert.alert('Enter category');

    const item = {
      id: Date.now().toString(),
      type: 'spend',
      amount: -Math.abs(amt),
      category: spendCategory,
      date: new Date().toISOString()
    };

    const next = [item, ...cashList];

    await AsyncStorage.setItem('expo_cash', JSON.stringify(next));
    setCashList(next);

    setSpendAmount('');
    setSpendCategory('');
  };

  const resetBalance = async () => {
    await AsyncStorage.setItem('expo_cash', JSON.stringify([]));
    setCashList([]);
  };

  /* ---------------- UI ---------------- */

  return (
    <SafeAreaView style={s.root}>

      {/* HEADER */}
      <TouchableOpacity onPress={onBack}>
        <Text style={s.back}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={s.title}>Cash Wallet</Text>


      {/* BALANCE */}
      <View style={s.balanceCard}>
        <Text style={s.balanceLabel}>Available Balance</Text>
        <Text style={s.balanceAmount}>₹ {balance.toFixed(2)}</Text>

        <TouchableOpacity style={s.resetBtn} onPress={resetBalance}>
          <Text style={s.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>


      {/* WITHDRAW */}
      <View style={s.card}>
        <Text style={s.sectionTitle}>Withdraw</Text>

        <View style={s.row}>
          <TextInput
            style={s.input}
            keyboardType="numeric"
            placeholder="Amount"
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
          />

          <TouchableOpacity style={s.greenBtn} onPress={addWithdraw}>
            <Text style={s.btnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* SPEND */}
      <View style={s.card}>
        <Text style={s.sectionTitle}>Spend</Text>

        <TextInput
          style={[s.input, { marginBottom: 10 }]}
          placeholder="Category"
          value={spendCategory}
          onChangeText={setSpendCategory}
        />

        <View style={s.row}>
          <TextInput
            style={s.input}
            keyboardType="numeric"
            placeholder="Amount"
            value={spendAmount}
            onChangeText={setSpendAmount}
          />

          <TouchableOpacity style={s.redBtn} onPress={addSpend}>
            <Text style={s.btnText}>Spend</Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* ACTIVITY */}
      <Text style={s.sectionTitle}>Recent Activity</Text>

      <FlatList
        data={cashList}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={s.activityRow}>
            <Text style={{ flex: 1 }}>
              {item.type === 'withdraw' ? 'Withdraw' : item.category}
            </Text>

            <Text
              style={[
                s.amount,
                { color: item.amount > 0 ? '#14c8a0' : '#ff6b6b' }
              ]}
            >
              {item.amount > 0
                ? `+₹ ${item.amount}`
                : `-₹ ${Math.abs(item.amount)}`}
            </Text>
          </View>
        )}
      />

    </SafeAreaView>
  );
}


/* ---------------- STYLES ---------------- */

const s = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: '#e8f7ef',
    paddingHorizontal: 16,
    paddingTop: 10
  },

  back: {
    fontWeight: '700',
    color: '#234d2f',
    marginBottom: 8
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 14,
    color: '#234d2f'
  },

  balanceCard: {
    backgroundColor: '#14c8a0',
    padding: 26,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 18,
    elevation: 6
  },

  balanceLabel: {
    color: '#fff',
    fontSize: 14
  },

  balanceAmount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    marginVertical: 6
  },

  resetBtn: {
    backgroundColor: '#ffffff40',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10
  },

  resetText: {
    color: '#fff',
    fontWeight: '700'
  },

  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
    marginBottom: 14,
    elevation: 4
  },

  sectionTitle: {
    fontWeight: '800',
    marginBottom: 10
  },

  row: {
    flexDirection: 'row',
    gap: 10
  },

  input: {
    flex: 1,
    backgroundColor: '#f7f7f7',
    padding: 12,
    borderRadius: 10
  },

  greenBtn: {
    backgroundColor: '#14c8a0',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 10
  },

  redBtn: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 10
  },

  btnText: {
    color: '#fff',
    fontWeight: '800'
  },

  activityRow: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    flexDirection: 'row',
    elevation: 2
  },

  amount: {
    fontWeight: '800'
  }

});
