import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Alert, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'expo_expenses';

const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food', icon: '🍔' },
  { id: 'transport', name: 'Transportation', icon: '🚌' },
  { id: 'medicine', name: 'Medicine', icon: '💊' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️' },
  { id: 'gifts', name: 'Gifts', icon: '🎁' },
  { id: 'rent', name: 'Rent', icon: '🏠' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬' },
  { id: 'academics', name: 'Academics', icon: '📚' },
  { id: 'savings', name: 'Savings', icon: '💰' },
  { id: 'other', name: 'Other', icon: '⚪' },
];

export default function AddressExpenses({ onBack }){
  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState(null);
  const [list, setList] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [monthlyBudget, setMonthlyBudget] = useState(0);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('view'); // 'view' | 'addCat'
  const [modalCat, setModalCat] = useState(null);
  const [modalAmount, setModalAmount] = useState('');
  const [modalDate, setModalDate] = useState('');
  const [modalNewCatName, setModalNewCatName] = useState('');

  useEffect(()=>{ load(); loadPlanner(); },[]);

  async function loadPlanner(){
    try{
      const raw = await AsyncStorage.getItem('planner_data');
      const planner = raw ? JSON.parse(raw) : null;
      if (planner) setMonthlyBudget(planner.monthly || 0);
    }catch(e){ console.warn(e); }
  }

  async function load(){
    try{
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      let arr = raw ? JSON.parse(raw) : [];
      // normalize: if an expense's category is a name that matches an existing category,
      // convert it to that category's id so it appears under the correct tile.
      const nameToId = {};
      (categories || []).forEach(c=> nameToId[(c.name||'').toLowerCase()] = c.id);
      let changed = false;
      arr = arr.map(it=>{
        if(!it || !it.category) return it;
        // already an id
        if((categories||[]).find(c=> c.id === it.category)) return it;
        const maybe = nameToId[(it.category||'').toLowerCase()];
        if(maybe){ changed = true; return { ...it, category: maybe }; }
        return it;
      });
      if(changed) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      setList(arr);
    }catch(e){ console.warn(e); }
  }

  function createCategory(name){
    const n = (name||'').trim();
    if(!n) return null;
    const id = n.toLowerCase().replace(/\s+/g,'-') + '-' + Date.now();
    const cat = { id, name: n, icon: '⚪' };
    setCategories(prev => [cat, ...prev]);
    return cat;
  }

  async function add(){
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { Alert.alert('Enter a positive amount'); return; }
    if(!selectedCat){ Alert.alert('Select a category first'); return; }
    const item = { id: Date.now().toString(), amount: -Math.abs(amt), category: selectedCat, date: new Date().toISOString() };
    const next = [item, ...list];
    setList(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAmount('');
  }

  async function clearAll(){
    await AsyncStorage.removeItem(STORAGE_KEY);
    setList([]);
  }

  // compute current balance from expenses and cash (simple sum)
  async function computeBalance(){
    try{
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      const rawCash = await AsyncStorage.getItem('expo_cash');
      const cashArr = rawCash ? JSON.parse(rawCash) : [];
      const merged = arr.concat(cashArr.map(c=> ({ ...c })));
      return merged.reduce((s,it)=> s + (it.amount || 0), 0);
    }catch(e){ return 0; }
  }

  // savings display removed per request

  return (
    <View style={s.container}>
      <View style={s.header}><TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity></View>
      <Text style={s.title}>Address Expenses</Text>

      <Text style={{marginTop:8, marginLeft:6, color:'#234d2f', fontWeight:'700'}}>Choose category</Text>
      <FlatList
        data={[{ id: '__add__', name: 'Add', icon: '➕' }, ...categories]}
        keyExtractor={c=>c.id}
        numColumns={3}
        columnWrapperStyle={{justifyContent:'flex-start'}}
        contentContainerStyle={{paddingVertical:8}}
        renderItem={({item})=>{
          if(item.id === '__add__'){
            return (
              <TouchableOpacity onPress={()=>{ setModalMode('addCat'); setModalNewCatName(''); setModalCat(null); setModalAmount(''); setModalDate(new Date().toISOString().slice(0,10)); setModalVisible(true); }} style={{flex:1, alignItems:'center', padding:8}}>
                <View style={s.catTile}>
                  <Text style={{fontSize:32}}>{item.icon}</Text>
                </View>
                <Text style={{fontSize:13, marginTop:8, textAlign:'center'}}>Add</Text>
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity key={item.id} onPress={()=>{ setSelectedCat(selectedCat===item.id?null:item.id); setModalMode('view'); setModalCat(item.id); setModalAmount(''); setModalDate(new Date().toISOString().slice(0,10)); setModalVisible(true); }} style={{flex:1, alignItems:'center', padding:8}}>
              <View style={[s.catTile, selectedCat===item.id && s.catTileActive]}>
                <Text style={{fontSize:32}}>{item.icon}</Text>
              </View>
              <Text style={{fontSize:13, marginTop:8, textAlign:'center'}}>{item.name}</Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* Manual adding of expenses removed here — expenses arrive from Wallet/SMS.
          Keep this screen for viewing categories and their expenses only. */}

      {/* savings removed */}

      <View style={{flex:1, marginTop:6}}>
        <Text style={{paddingHorizontal:6, paddingBottom:6, fontWeight:'700'}}>Expenses</Text>
        <FlatList
  data={ selectedCat ? list.filter(i=> i.category===selectedCat) : list }
  keyExtractor={i=>i.id}
  renderItem={({item})=> {
    const cat = categories.find(c => c.id === item.category);

    return (
      <View style={s.row}>
        <Text style={{fontWeight:'600', color:'#234d2f'}}>
          {cat?.icon} {cat?.name}
        </Text>

        <Text style={{fontWeight:'800', color:'#b00020'}}>
          -Rs {Math.abs(item.amount)}
        </Text>
      </View>
    );
  }}
/>

      </View>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{flex:1, justifyContent:'center', backgroundColor:'rgba(0,0,0,0.4)'}}>
          <View style={{margin:18, backgroundColor:'#fff', borderRadius:12, padding:12}}>
            <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
              <Text style={{fontWeight:'800'}}>{modalMode === 'addCat' ? 'Add Category' : (categories.find(c=>c.id===modalCat)||{}).name}</Text>
              <TouchableOpacity onPress={()=>setModalVisible(false)}><Text style={{color:'#234d2f', fontWeight:'700'}}>Close</Text></TouchableOpacity>
            </View>

            {modalMode === 'addCat' ? (
              <View style={{marginTop:8}}>
                <Text style={{marginBottom:6}}>Category name</Text>
                <TextInput placeholder='Category name' value={modalNewCatName} onChangeText={setModalNewCatName} style={[s.input,{marginBottom:6}]} />
                <View style={{flexDirection:'row', justifyContent:'flex-end'}}>
                  <TouchableOpacity style={[s.addBtn,{marginRight:8}]} onPress={()=>{
                    const created = createCategory(modalNewCatName);
                    if(!created){ Alert.alert('Enter category name'); return; }
                    setModalMode('view');
                    setModalCat(created.id);
                    setModalAmount('');
                    setModalDate(new Date().toISOString().slice(0,10));
                  }}><Text style={{color:'#fff', fontWeight:'700'}}>Add</Text></TouchableOpacity>
                  <TouchableOpacity style={[s.addBtn,{backgroundColor:'#bbb'}]} onPress={()=>{ setModalVisible(false); }}><Text style={{color:'#fff', fontWeight:'700'}}>Done</Text></TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <View style={{marginTop:8, maxHeight:340}}>
                  <FlatList data={ list.filter(i=> i.category===modalCat) } keyExtractor={i=>i.id} renderItem={({item})=> (
                    <View style={[s.row,{paddingVertical:8}]}> 
                      <Text>{new Date(item.date).toLocaleDateString()}</Text>
                      <Text>{item.amount}</Text>
                    </View>
                  )} />
                </View>
                <View style={{flexDirection:'row', justifyContent:'flex-end', marginTop:8}}>
                  <TouchableOpacity style={[s.addBtn,{backgroundColor:'#bbb'}]} onPress={()=>{ setModalVisible(false); }}><Text style={{color:'#fff', fontWeight:'700'}}>Done</Text></TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <View style={{flexDirection:'row', justifyContent:'space-between', marginTop:12}}>
        <TouchableOpacity onPress={load}><Text style={{color:'#234d2f'}}>Reload</Text></TouchableOpacity>
        <TouchableOpacity onPress={clearAll}><Text style={{color:'#b00020'}}>Clear All</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({

  /* ---------- SCREEN ---------- */

  container:{
    flex:1,
    padding:16,
    backgroundColor:'#f4fbf7',
  },

  header:{
    height:50,
    justifyContent:'center',
  },

  back:{
    color:'#234d2f',
    fontWeight:'700',
    fontSize:16,
  },

  title:{
    fontSize:26,
    fontWeight:'800',
    color:'#234d2f',
    marginTop:6,
    marginBottom:8,
  },

  /* ---------- INPUTS ---------- */

  input:{
    backgroundColor:'#fff',
    padding:12,
    borderRadius:12,
    marginBottom:10,
    borderWidth:1,
    borderColor:'#e6efe9',
  },

  /* ---------- CATEGORY TILES ---------- */

  catTile:{
    width:100,
    height:100,
    backgroundColor:'#fff',
    borderRadius:18,
    alignItems:'center',
    justifyContent:'center',

    elevation:4,
    shadowColor:'#000',
    shadowOpacity:0.08,
    shadowRadius:6,
    shadowOffset:{width:0,height:3},
  },

  catTileActive:{
    borderWidth:2,
    borderColor:'#7fcf8f',
  },

  /* ---------- BUTTONS ---------- */

  btn:{
    backgroundColor:'#7fcf8f',
    padding:12,
    borderRadius:12,
    alignItems:'center',
    flex:1,
    marginRight:8,
  },

  btnText:{
    color:'#fff',
    fontWeight:'700',
  },

  addBtn:{
    backgroundColor:'#234d2f',
    paddingVertical:10,
    paddingHorizontal:14,
    borderRadius:12,
    justifyContent:'center',
    alignItems:'center',
  },

  /* ---------- EXPENSE LIST ---------- */

  row:{
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center',
    padding:14,
    marginVertical:6,
    backgroundColor:'#fff',
    borderRadius:14,

    elevation:3,
    shadowColor:'#000',
    shadowOpacity:0.06,
    shadowRadius:5,
    shadowOffset:{width:0,height:2},
  },

});


function formatCurrency(v){ if (v == null) return '-'; return (v>=0? 'Rs.':'-Rs.') + Math.abs(v); }
