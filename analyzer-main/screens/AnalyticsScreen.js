import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  RefreshControl,
  StatusBar,
  Platform
} from 'react-native';

import { Calendar } from 'react-native-calendars';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen({ onBack }) {

  const [selectedDate, setSelectedDate] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [dayExpenses, setDayExpenses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const [monthData, setMonthData] = useState([]);
  const [weekData, setWeekData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  /* ---------------- LOAD ---------------- */

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    if (selectedDate) filterDayExpenses();
    computeGraphs();
  }, [selectedDate, expenses]);

  async function loadExpenses() {
    const raw = await AsyncStorage.getItem('expo_expenses');
    const arr = raw ? JSON.parse(raw) : [];
    setExpenses(arr);
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExpenses();
    setRefreshing(false);
  };

  /* ---------------- DAY FILTER ---------------- */

  function filterDayExpenses() {
    const day = new Date(selectedDate);

    const filtered = expenses.filter(e => {
      const d = new Date(e.date);
      return d.toDateString() === day.toDateString() && e.amount < 0;
    });

    setDayExpenses(filtered);
  }

  /* ---------------- GRAPH DATA ---------------- */

  function computeGraphs() {

    const now = new Date();

    /* MONTH */
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const sum = expenses.reduce((s, e) => {
        const d = new Date(e.date);
        if (d >= start && d < end && e.amount < 0)
          s += Math.abs(e.amount);
        return s;
      }, 0);

      months.push({
        label: start.toLocaleString('default', { month: 'short' }),
        amount: sum
      });
    }
    setMonthData(months);

    /* WEEK */
    const weeks = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(now.getDate() - (i * 7));

      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const sum = expenses.reduce((s, e) => {
        const d = new Date(e.date);
        if (d >= start && d <= end && e.amount < 0)
          s += Math.abs(e.amount);
        return s;
      }, 0);

      weeks.push({
        label: `W${6 - i}`,
        amount: sum
      });
    }
    setWeekData(weeks);

    /* CATEGORY */
    const map = {};
    expenses.forEach(e => {
      if (e.amount < 0) {
        map[e.category] = (map[e.category] || 0) + Math.abs(e.amount);
      }
    });

    const colors = ['#14c8a0','#1e66d0','#ff6b6b','#f7b731','#9b59b6'];

    const cats = Object.keys(map).map((k, i) => ({
      name: k,
      amount: map[k],
      color: colors[i % colors.length],
      legendFontColor: '#234d2f',
      legendFontSize: 13
    }));

    setCategoryData(cats);
  }

  /* ---------------- CHART CONFIG ---------------- */

  const chartConfig = {
    backgroundGradientFrom: '#e8f7ef',
    backgroundGradientTo: '#e8f7ef',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(20,200,160,${opacity})`, // FIX
    labelColor: (opacity = 1) => `rgba(35,77,47,${opacity})`
  };

  /* ---------------- UI ---------------- */

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >

      {/* SAFE TOP SPACE */}
      <View style={{ height: Platform.OS === 'android' ? StatusBar.currentHeight : 40 }} />

      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Analytics</Text>

      {/* CALENDAR */}
      <View style={styles.card}>
        <Calendar
          onDayPress={d => setSelectedDate(d.dateString)}
          markedDates={{
            [selectedDate]: { selected: true, selectedColor: '#14c8a0' }
          }}
        />
      </View>

      {/* DAY EXPENSES */}
      {selectedDate && (
        <View style={styles.card}>
          <Text style={styles.sub}>Day Expenses</Text>

          {dayExpenses.length === 0 ? (
            <Text>No expenses</Text>
          ) : (
            dayExpenses.map(e => (
              <View key={e.id} style={styles.row}>
                <Text>{e.category}</Text>
                <Text>₹ {Math.abs(e.amount)}</Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* MONTH */}
      {monthData.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sub}>Monthly</Text>
          <LineChart
            width={screenWidth - 60}
            height={220}
            data={{
              labels: monthData.map(m => m.label),
              datasets: [{ data: monthData.map(m => m.amount) }]
            }}
            chartConfig={chartConfig}
            bezier
          />
        </View>
      )}

      {/* WEEK */}
      {weekData.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sub}>Weekly</Text>
          <LineChart
            width={screenWidth - 60}
            height={220}
            data={{
              labels: weekData.map(w => w.label),
              datasets: [{ data: weekData.map(w => w.amount) }]
            }}
            chartConfig={chartConfig}
            bezier
          />
        </View>
      )}

      {/* CATEGORY */}
      {categoryData.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sub}>Category Split</Text>

          <PieChart
            data={categoryData}
            width={screenWidth - 60}
            height={200}
            accessor="amount"
            chartConfig={chartConfig}
            backgroundColor="transparent"
          />

          <BarChart
            width={screenWidth - 60}
            height={220}
            data={{
              labels: categoryData.map(c => c.name),
              datasets: [{ data: categoryData.map(c => c.amount) }]
            }}
            chartConfig={chartConfig}
          />
        </View>
      )}

    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e8f7ef',
    padding: 16
  },
  back: {
    fontWeight: '700',
    color: '#234d2f'
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginVertical: 10,
    color: '#234d2f'
  },
  sub: {
    fontWeight: '700',
    marginBottom: 8
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
    elevation: 4
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6
  }
});
