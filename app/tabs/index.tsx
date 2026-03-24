import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getStretchesByArea, voteStretch, Stretch } from '../../lib/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AREAS = ['Shoulder', 'Neck', 'Knee', 'Lower back', 'Hip', 'Wrist'];

export default function HomeScreen() {
  const router = useRouter();
  const [activeArea, setActiveArea] = useState('Shoulder');
  const [stretches, setStretches] = useState<Stretch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [voted, setVoted] = useState<Record<string, 'up' | 'down'>>({});

  const loadVotes = async () => {
    const raw = await AsyncStorage.getItem('voted');
    if (raw) setVoted(JSON.parse(raw));
  };

  const saveVote = async (id: string, vote: 'up' | 'down') => {
    const next = { ...voted, [id]: vote };
    setVoted(next);
    await AsyncStorage.setItem('voted', JSON.stringify(next));
  };

  const fetchStretches = useCallback(async () => {
    try {
      const data = await getStretchesByArea(activeArea);
      setStretches(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeArea]);

  useEffect(() => {
    setLoading(true);
    loadVotes();
    fetchStretches();
  }, [activeArea]);

  const handleVote = async (stretch: Stretch, vote: 'up' | 'down') => {
    if (voted[stretch.id]) {
      Alert.alert('Already voted', 'You already rated this stretch.');
      return;
    }
    await voteStretch(stretch.id, vote);
    await saveVote(stretch.id, vote);
    // Optimistic update
    setStretches((prev) =>
      prev.map((s) =>
        s.id === stretch.id
          ? {
              ...s,
              upvotes: vote === 'up' ? s.upvotes + 1 : s.upvotes,
              downvotes: vote === 'down' ? s.downvotes + 1 : s.downvotes,
              helpRate:
                vote === 'up'
                  ? Math.round(((s.upvotes + 1) / (s.upvotes + s.downvotes + 1)) * 100)
                  : Math.round((s.upvotes / (s.upvotes + s.downvotes + 1)) * 100),
            }
          : s
      )
    );
  };

  const renderStretch = ({ item, index }: { item: Stretch; index: number }) => {
    const total = item.upvotes + item.downvotes;
    const isNew = total < 5;
    const myVote = voted[item.id];

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardRank}>#{index + 1} · {item.area}</Text>
            <Text style={styles.cardName}>{item.name}</Text>
            <Text style={styles.cardHow}>{item.how}</Text>
            <Text style={styles.cardDur}>{item.duration}</Text>
          </View>
          <View>
            {isNew ? (
              <View style={styles.badgeNew}><Text style={styles.badgeNewText}>New</Text></View>
            ) : (
              <View style={styles.badgeHelp}>
                <Text style={styles.badgeHelpText}>{item.helpRate}% helped</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.voteRow}>
          <TouchableOpacity
            style={[styles.voteBtn, myVote === 'up' && styles.voteBtnUpActive]}
            onPress={() => handleVote(item, 'up')}
          >
            <Text style={[styles.voteBtnText, myVote === 'up' && styles.voteBtnUpText]}>▲ It helped</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.voteBtn, myVote === 'down' && styles.voteBtnDownActive]}
            onPress={() => handleVote(item, 'down')}
          >
            <Text style={[styles.voteBtnText, myVote === 'down' && styles.voteBtnDownText]}>▼ No relief</Text>
          </TouchableOpacity>
          <Text style={styles.voteCount}>{total} vote{total !== 1 ? 's' : ''}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>StretchRelief</Text>
          <Text style={styles.appSub}>Ranked by real relief</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add')}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Area tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
      >
        {AREAS.map((area) => (
          <TouchableOpacity
            key={area}
            style={[styles.tab, activeArea === area && styles.tabActive]}
            onPress={() => setActiveArea(area)}
          >
            <Text style={[styles.tabText, activeArea === area && styles.tabTextActive]}>
              {area}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Top-ranked for {activeArea.toLowerCase()} pain</Text>

      {/* Stretch list */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#534AB7" />
      ) : (
        <FlatList
          data={stretches}
          keyExtractor={(item) => item.id}
          renderItem={renderStretch}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStretches(); }} tintColor="#534AB7" />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No stretches yet. Be the first to add one!</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingTop: 60, paddingHorizontal: 16, paddingBottom: 12,
  },
  appTitle: { fontSize: 24, fontWeight: '600', color: '#1a1a1a' },
  appSub: { fontSize: 12, color: '#888', marginTop: 2 },
  addBtn: {
    backgroundColor: '#534AB7', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  tabsContainer: { paddingHorizontal: 16, paddingBottom: 8, gap: 8, flexDirection: 'row' },
  tab: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 0.5, borderColor: '#ddd', backgroundColor: '#fff',
  },
  tabActive: { backgroundColor: '#534AB7', borderColor: '#534AB7' },
  tabText: { fontSize: 13, color: '#666', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  sectionTitle: { fontSize: 13, color: '#888', paddingHorizontal: 16, paddingBottom: 8, fontWeight: '500' },
  listContent: { paddingHorizontal: 12, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 0.5,
    borderColor: '#e8e8e8', padding: 14, marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  cardInfo: { flex: 1 },
  cardRank: { fontSize: 11, color: '#aaa', marginBottom: 3 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#1a1a1a', marginBottom: 4 },
  cardHow: { fontSize: 13, color: '#555', lineHeight: 18, marginBottom: 4 },
  cardDur: { fontSize: 11, color: '#aaa' },
  badgeHelp: { backgroundColor: '#EAF3DE', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  badgeHelpText: { fontSize: 11, color: '#3B6D11', fontWeight: '500' },
  badgeNew: { backgroundColor: '#E6F1FB', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  badgeNewText: { fontSize: 11, color: '#185FA5', fontWeight: '500' },
  voteRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 12, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: '#f0f0f0',
  },
  voteBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    borderWidth: 0.5, borderColor: '#e0e0e0',
  },
  voteBtnUpActive: { backgroundColor: '#EAF3DE', borderColor: '#C0DD97' },
  voteBtnDownActive: { backgroundColor: '#FCEBEB', borderColor: '#F7C1C1' },
  voteBtnText: { fontSize: 12, color: '#888' },
  voteBtnUpText: { color: '#3B6D11' },
  voteBtnDownText: { color: '#A32D2D' },
  voteCount: { marginLeft: 'auto', fontSize: 12, color: '#bbb' },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 14 },
});
