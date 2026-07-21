import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>GUISED UP</Text>
        <Text style={styles.title}>Real Connections</Text>
        <Text style={styles.description}>
          The mobile foundation is ready. The personalized feed will be built on
          its own feature branch.
        </Text>
        <StatusBar style="dark" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F1EA',
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  eyebrow: {
    color: '#276354',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.4,
    marginBottom: 12,
  },
  title: {
    color: '#18211E',
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1.4,
    marginBottom: 14,
  },
  description: {
    color: '#55615D',
    fontSize: 17,
    lineHeight: 26,
    maxWidth: 420,
  },
});
