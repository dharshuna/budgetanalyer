import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  ScrollView,
  StatusBar,
  Platform
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'planner_data';

export default function PlannerScreen({ onBack }) {

  const [monthly, setMonthly] = useState('');
  const [weekly, setWeekly] = useState('');
  const [categories, setCategories] = useState([
    { id: 'food', name: 'Food', amount: '' },
    { id: 'transport', name: 'Transport', amount: '' },
    { id: 'medicine', name: 'Medicine', amount: '' },
    { id: 'gifts', name: 'Gifts', amount: '' },
  ]);

  const [newCat, setNewCat] = useState('');

  /* ---------------- LOAD ---------------- */

  useEffect(() => { load(); }, []);

  async function load() {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const obj = JSON.parse(raw);

    setMonthly(String(obj.monthly || ''));
    setWeekly(String(obj.weekly || ''));
    setCategories(obj.categories || categories);
  }

  /* ---------------- CALC ---------------- */

  const sum = () =>
    categories.reduce((s, c) => s + (Number(c.amount) || 0), 0);

  const remaining = () =>
    (Number(monthly) || 0) - sum();

  const over = sum() > (Number(monthly) || 0);

  /* ---------------- ACTIONS ---------------- */

  function update(id, val) {
    setCategories(prev =>
      prev.map(c => c.id === id ? { ...c, amount: val } : c)
    );
  }

  function addCategory() {
    if (!newCat.trim()) return;

    setCategories(prev => [
      { id: Date.now().toString(), name: newCat, amount: '' },
      ...prev
    ]);

    setNewCat('');
  }

  async function save() {
    if (over) return Alert.alert('Over budget');

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      monthly: Number(monthly),
      weekly: Number(weekly),
      categories
    }));

    Alert.alert('Saved');
  }

  /* ---------------- UI ---------------- */

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      {/* TOP SAFE SPACE (NO LIBRARY NEEDED) */}
      <View style={{ height: Platform.OS === 'android' ? StatusBar.currentHeight : 40 }} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Budget Planner</Text>

        <View style={{ width: 60 }} />
      </View>


      {/* BUDGET CARDS */}
      <View style={styles.row}>
        <View style={styles.cardGreen}>
          <Text style={styles.labelWhite}>Monthly</Text>
          <TextInput
            style={styles.bigInput}
            keyboardType="numeric"
            value={monthly}
            onChangeText={setMonthly}
            placeholder="0"
          />
        </View>

        <View style={styles.cardGreen}>
          <Text style={styles.labelWhite}>Weekly</Text>
          <TextInput
            style={styles.bigInput}
            keyboardType="numeric"
            value={weekly}
            onChangeText={setWeekly}
            placeholder="0"
          />
        </View>
      </View>


      {/* CATEGORY CARD */}
      <View style={styles.card}>
        <Text style={styles.section}>Categories</Text>

        <FlatList
          data={categories}
          scrollEnabled={false}
          keyExtractor={i => i.id}
          renderItem={({ item }) => (
            <View style={styles.catRow}>
              <Text style={{ flex: 1 }}>{item.name}</Text>
              <TextInput
                style={styles.catInput}
                keyboardType="numeric"
                value={item.amount}
                onChangeText={v => update(item.id, v)}
              />
            </View>
          )}
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.catInput, { flex: 1 }]}
            value={newCat}
            placeholder="New category"
            onChangeText={setNewCat}
          />

          <TouchableOpacity style={styles.btnDark} onPress={addCategory}>
            <Text style={{ color: '#fff' }}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* SUMMARY */}
      <View style={styles.summary}>
        <Text>Total: ₹ {sum()}</Text>
        <Text style={{ color: over ? 'red' : '#14c8a0' }}>
          {over ? 'Over budget' : `Remaining ₹ ${remaining()}`}
        </Text>
      </View>


      {/* SAVE */}
      <TouchableOpacity
        style={[styles.save, over && { backgroundColor: '#bbb' }]}
        onPress={save}
        disabled={over}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>Save</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: '#e8f7ef' },

  content: { padding: 18, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },

  back: { color: '#234d2f', fontWeight: '700' },

  title: { fontSize: 22, fontWeight: '900', color: '#234d2f' },

  row: { flexDirection: 'row', gap: 10 },

  cardGreen: {
    flex: 1,
    backgroundColor: '#14c8a0',
    padding: 14,
    borderRadius: 16
  },

  labelWhite: { color: '#fff', fontWeight: '700' },

  bigInput: {
    backgroundColor: '#fff',
    marginTop: 6,
    borderRadius: 8,
    padding: 10
  },

  card: {
    backgroundColor: '#fff',
    marginTop: 16,
    padding: 14,
    borderRadius: 16
  },

  section: { fontWeight: '800', marginBottom: 10 },

  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },

  catInput: {
    width: 100,
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    padding: 8,
    textAlign: 'right'
  },

  btnDark: {
    backgroundColor: '#234d2f',
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 8
  },

  summary: {
    marginTop: 16,
    alignItems: 'center'
  },

  save: {
    marginTop: 16,
    backgroundColor: '#234d2f',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center'
  }

});
