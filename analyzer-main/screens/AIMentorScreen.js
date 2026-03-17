import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_KEY = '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';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export default function AIMentorScreen({ onBack }){
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [budgetData, setBudgetData] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const flatListRef = useRef(null);

  useEffect(() => {
    loadData();
    // Initial AI message
    setMessages([{ id: '1', text: 'Hello! I\'m your AI mentor. I can help with budgeting, analyze your emotions, and give spending suggestions. How are you feeling today?', sender: 'ai' }]);
  }, []);

  async function loadData() {
    try {
      const plannerRaw = await AsyncStorage.getItem('planner_data');
      const planner = plannerRaw ? JSON.parse(plannerRaw) : null;
      setBudgetData(planner);

      const expensesRaw = await AsyncStorage.getItem('expo_expenses');
      const expList = expensesRaw ? JSON.parse(expensesRaw) : [];
      setExpenses(expList);
    } catch (e) {
      console.warn('Error loading data:', e);
    }
  }

  function analyzeSpendingPatterns() {
    if (!expenses.length) return 'No expenses recorded yet.';

    const now = new Date();
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const weeklyExpenses = expenses.filter(e => new Date(e.date) >= weekStart);
    const monthlyExpenses = expenses.filter(e => new Date(e.date) >= monthStart);

    const totalWeekly = weeklyExpenses.reduce((s, e) => s + Math.abs(e.amount), 0);
    const totalMonthly = monthlyExpenses.reduce((s, e) => s + Math.abs(e.amount), 0);

    const weeklyBudget = budgetData?.weekly || 0;
    const monthlyBudget = budgetData?.monthly || 0;

    let analysis = '';
    if (weeklyBudget && totalWeekly > weeklyBudget) {
      analysis += `Your weekly spending (${totalWeekly.toFixed(2)}) has exceeded your budget (${weeklyBudget}). `;
    }
    if (monthlyBudget && totalMonthly > monthlyBudget) {
      analysis += `Your monthly spending (${totalMonthly.toFixed(2)}) has exceeded your budget (${monthlyBudget}). `;
    }

    // Analyze spending by week halves
    const midWeek = new Date(weekStart.getTime() + 3.5 * 24 * 60 * 60 * 1000);
    const firstHalf = weeklyExpenses.filter(e => new Date(e.date) < midWeek);
    const secondHalf = weeklyExpenses.filter(e => new Date(e.date) >= midWeek);
    const firstHalfTotal = firstHalf.reduce((s, e) => s + Math.abs(e.amount), 0);
    const secondHalfTotal = secondHalf.reduce((s, e) => s + Math.abs(e.amount), 0);

    if (firstHalfTotal > secondHalfTotal) {
      analysis += 'You tend to spend more in the first half of the week. ';
    } else if (secondHalfTotal > firstHalfTotal) {
      analysis += 'You tend to spend more in the second half of the week. ';
    }

    return analysis || 'Your spending is within budget limits.';
  }

  async function sendMessage() {
    if (!input.trim()) return;

    const userMessage = { id: Date.now().toString(), text: input.trim(), sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const spendingAnalysis = analyzeSpendingPatterns();

      const prompt = `
You are an AI mentor for budgeting and emotional support. Analyze the user's message for emotions and correlate with spending patterns.

User message: "${userMessage.text}"

Budget data: ${JSON.stringify(budgetData)}
Spending analysis: ${spendingAnalysis}

Instructions:
- Analyze emotions in the user's message (e.g., stressed, happy, sad).
- If stressed and mentioning activities like going to theater, check budget and suggest cheaper alternatives (e.g., watch on OTT, small popcorn).
- If happy, suggest spending more on positive categories like food or entertainment.
- Monitor spending: If budget exceeded, ask why they spent and give suggestions.
- Analyze spending patterns: Note if they spend more in first/last week.
- Provide budgeting tips and emotional support.
- Keep responses helpful, empathetic, and concise.
- If suggesting navigation to planner, mention it.
      `;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const aiText = data.choices[0]?.message?.content || 'Sorry, I couldn\'t generate a response.';

      const aiMessage = { id: (Date.now() + 1).toString(), text: aiText, sender: 'ai' };
      setMessages(prev => [...prev, aiMessage]);

      // Scroll to bottom
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    } catch (error) {
      console.error('API Error:', error);
      Alert.alert('Error', 'Failed to get AI response. Please try again.');
      const errorMessage = { id: (Date.now() + 1).toString(), text: 'Sorry, I encountered an error. Please try again.', sender: 'ai' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  const renderMessage = ({ item }) => (
    <View style={[s.message, item.sender === 'user' ? s.userMessage : s.aiMessage]}>
      <Text style={s.messageText}>{item.text}</Text>
    </View>
  );

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity>
        <Text style={s.title}>AI Mentor</Text>
        <View style={{width:60}} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        style={s.chatContainer}
        contentContainerStyle={{ paddingVertical: 10 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <View style={s.inputContainer}>
        <TextInput
          style={s.textInput}
          value={input}
          onChangeText={setInput}
          placeholder="Type your message..."
          multiline
          maxLength={500}
        />
        <TouchableOpacity style={s.sendButton} onPress={sendMessage} disabled={loading || !input.trim()}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.sendText}>Send</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({

  /* ---------- SCREEN ---------- */

  container: {
    flex: 1,
    backgroundColor: '#f4fbf7',
  },

  /* ---------- HEADER ---------- */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    backgroundColor: '#fff',

    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  back: {
    color: '#234d2f',
    fontWeight: '700',
    fontSize: 16,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#234d2f',
  },

  /* ---------- CHAT AREA ---------- */

  chatContainer: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
  },

  message: {
    marginVertical: 6,
    padding: 14,
    borderRadius: 18,
    maxWidth: '80%',
  },

  /* user bubble */
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#7fcf8f',

    elevation: 2,
  },

  /* ai bubble */
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',

    borderWidth: 1,
    borderColor: '#e6efe9',

    elevation: 2,
  },

  messageText: {
    color: '#234d2f',
    fontSize: 14,
    lineHeight: 20,
  },

  /* ---------- INPUT BAR ---------- */

  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#e6efe9',
  },

  textInput: {
    flex: 1,
    backgroundColor: '#f4fbf7',
    borderRadius: 14,
    padding: 12,
    marginRight: 8,
    maxHeight: 100,
  },

  sendButton: {
    backgroundColor: '#234d2f',
    paddingHorizontal: 18,
    borderRadius: 14,
    justifyContent: 'center',
  },

  sendText: {
    color: '#fff',
    fontWeight: '700',
  },

});
