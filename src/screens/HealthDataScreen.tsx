import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, Button } from 'react-native-paper';
import { HealthDataService, DailyHealthSummary } from '../services/HealthDataService';

const HealthDataScreen: React.FC = () => {
  const [summary, setSummary] = useState<DailyHealthSummary | null>(null);
  const [weekly, setWeekly] = useState<DailyHealthSummary[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const today = await HealthDataService.getDailySummary(new Date());
    setSummary(today);
    const trends = await HealthDataService.getWeeklyTrends();
    setWeekly(trends);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await HealthDataService.collectCurrentData();
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Today's Summary</Title>
          {summary ? (
            <View style={styles.grid}>
              <View style={styles.metric}><Text style={styles.label}>Heart</Text><Text style={styles.value}>{summary.averageHeartRate} bpm</Text></View>
              <View style={styles.metric}><Text style={styles.label}>Steps</Text><Text style={styles.value}>{summary.totalSteps}</Text></View>
              <View style={styles.metric}><Text style={styles.label}>Sleep</Text><Text style={styles.value}>{summary.sleepHours.toFixed(1)} h</Text></View>
              <View style={styles.metric}><Text style={styles.label}>Stress</Text><Text style={styles.value}>{summary.stressLevel}/10</Text></View>
            </View>
          ) : (
            <Text style={styles.empty}>No data yet.</Text>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Last 7 Days</Title>
          {weekly.length ? weekly.map(d => (
            <View key={d.date} style={styles.row}>
              <Text style={styles.date}>{d.date}</Text>
              <Text style={styles.rowText}>Steps: {d.totalSteps}</Text>
              <Text style={styles.rowText}>Sleep: {d.sleepHours.toFixed(1)} h</Text>
              <Text style={styles.rowText}>Mood: {d.moodScore}/10</Text>
            </View>
          )) : (
            <Text style={styles.empty}>Not enough data.</Text>
          )}
        </Card.Content>
      </Card>

      <Button mode="contained" onPress={onRefresh} style={styles.button}>Refresh Now</Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  card: { margin: 16, elevation: 4 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  metric: { alignItems: 'center', flex: 1 },
  label: { fontSize: 12, color: '#666' },
  value: { fontSize: 14, color: '#333', fontWeight: 'bold', marginTop: 4 },
  empty: { color: '#777', marginTop: 8 },
  row: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  date: { fontSize: 12, color: '#888', marginBottom: 4 },
  rowText: { fontSize: 14, color: '#333' },
  button: { marginHorizontal: 16, marginBottom: 24 },
});

export default HealthDataScreen;


