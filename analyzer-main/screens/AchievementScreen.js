import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function AchievementScreen({ onBack }){
  return (
    <View style={s.container}>
      <View style={s.header}><TouchableOpacity onPress={onBack}><Text style={s.back}>‹ Back</Text></TouchableOpacity></View>
      <Text style={s.title}>Achievement</Text>
      <View style={s.badgeShelf}>
        <Text style={s.sectionTitle}>Badge Shelf</Text>
        <View style={s.badgeGrid}>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Budget Hero</Text>
          </View>
          <View style={s.badge}>
            <Text style={s.badgeIcon}>🏅</Text>
            <Text style={s.badgeText}>Starter</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Mindful Saver</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>30-Day Champion</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>No Spend Day</Text>
          </View>
          <View style={[s.badge, s.lockedBadge]}>
            <Text style={s.badgeIcon}>🔒</Text>
            <Text style={s.badgeText}>Savings Master</Text>
          </View>
        </View>
      </View>
      <View style={s.predictionsCard}>
        <Text style={s.sectionTitle}>AI Predictions</Text>
        <Text style={s.subtitle}>Here’s what you can unlock next week:</Text>
        <View style={s.list}>
          <Text style={s.listItem}>• 10-Day Consistency Badge</Text>
          <Text style={s.listItem}>• Savings Booster Badge</Text>
        </View>
        <TouchableOpacity style={s.button}>
          <Text style={s.buttonText}>View detailed forecast</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({

  container:{
    flex:1,
    padding:20,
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
    marginTop:10,
    marginBottom:10,
  },

  /* ---------- BADGE SHELF ---------- */

  badgeShelf:{
    backgroundColor:'#fff',
    padding:18,
    borderRadius:18,
    elevation:4,
    shadowColor:'#000',
    shadowOpacity:0.08,
    shadowRadius:6,
    shadowOffset:{width:0,height:3},
  },

  sectionTitle:{
    fontSize:18,
    fontWeight:'700',
    color:'#234d2f',
    marginBottom:14,
  },

  badgeGrid:{
    flexDirection:'row',
    flexWrap:'wrap',
    justifyContent:'space-between',
  },

  badge:{
    width:'30%',
    alignItems:'center',
    paddingVertical:16,
    borderRadius:16,
    backgroundColor:'#e8f7ef',
    marginBottom:14,
  },

  lockedBadge:{
    backgroundColor:'#f0f0f0',
    opacity:0.5,
  },

  badgeIcon:{
    fontSize:32,
    marginBottom:8,
  },

  badgeText:{
    fontSize:12,
    fontWeight:'600',
    textAlign:'center',
    color:'#234d2f',
  },

  /* ---------- PREDICTIONS CARD ---------- */

  predictionsCard:{
    marginTop:20,
    padding:20,
    borderRadius:18,
    backgroundColor:'#fff',
    elevation:4,
    shadowColor:'#000',
    shadowOpacity:0.08,
    shadowRadius:6,
    shadowOffset:{width:0,height:3},
  },

  subtitle:{
    fontSize:14,
    color:'#6b6b6b',
    marginBottom:12,
  },

  list:{
    marginBottom:16,
  },

  listItem:{
    fontSize:14,
    color:'#234d2f',
    marginBottom:6,
  },

  button:{
    backgroundColor:'#7fcf8f',
    paddingVertical:10,
    paddingHorizontal:16,
    borderRadius:12,
    alignSelf:'flex-start',
  },

  buttonText:{
    color:'#fff',
    fontWeight:'700',
  },
});
