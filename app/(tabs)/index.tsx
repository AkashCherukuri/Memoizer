import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, ActivityIndicator, Platform } from 'react-native';
import Voice from '@react-native-voice/voice';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface Memo {
  id: string;
  text: string;
  timestamp: Date;
}

export default function HomeScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Initialize voice recognition
    Voice.onSpeechStart = () => {
      setIsRecording(true);
      setCurrentText('');
    };

    Voice.onSpeechRecognized = () => {
      // Speech was recognized
    };

    Voice.onSpeechPartialResults = (e) => {
      // Update current text during recording for live feedback
      if (e.value && e.value.length > 0) {
        setCurrentText(e.value[0]);
      }
    };

    Voice.onSpeechEnd = () => {
      setIsRecording(false);
    };

    Voice.onSpeechError = (e) => {
      console.error('Speech recognition error:', e);
      setIsRecording(false);
    };

    Voice.onSpeechResults = (e) => {
      // Final results - add memo when transcription is complete
      if (e.value && e.value.length > 0) {
        const transcribedText = e.value[0];
        if (transcribedText.trim().length > 0) {
          const newMemo: Memo = {
            id: Date.now().toString(),
            text: transcribedText,
            timestamp: new Date(),
          };
          setMemos((prevMemos) => [...prevMemos, newMemo]);
        }
      }
      setCurrentText('');
    };

    // Check if voice recognition is available
    Voice.isAvailable()
      .then((available) => {
        setIsInitializing(false);
        if (!available) {
          console.warn('Speech recognition is not available');
        }
      })
      .catch((err) => {
        console.error('Error checking voice availability:', err);
        setIsInitializing(false);
      });

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const startRecording = async () => {
    try {
      await Voice.start('en-US');
      setCurrentText('');
    } catch (error) {
      console.error('Error starting voice recognition:', error);
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
    } catch (error) {
      console.error('Error stopping voice recognition:', error);
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (isInitializing) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <ThemedText style={styles.loadingText}>Initializing...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>Memoizer</ThemedText>
        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPress={handleRecordPress}
          activeOpacity={0.8}
        >
          {isRecording ? (
            <ThemedView style={styles.recordButtonInner}>
              <ThemedText style={styles.recordButtonText}>Stop</ThemedText>
            </ThemedView>
          ) : (
            <ThemedView style={styles.recordButtonInner}>
              <ThemedText style={styles.recordButtonText}>Record</ThemedText>
            </ThemedView>
          )}
        </TouchableOpacity>
        {isRecording && (
          <ThemedText style={styles.recordingIndicator}>Recording...</ThemedText>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        {memos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              No memos yet. Tap the Record button to start recording your first memo.
            </ThemedText>
          </View>
        ) : (
          memos.map((memo) => (
            <ThemedView key={memo.id} style={styles.memoCard}>
              <ThemedText style={styles.memoText}>{memo.text}</ThemedText>
              <ThemedText style={styles.memoTimestamp}>
                {memo.timestamp.toLocaleTimeString()}
              </ThemedText>
            </ThemedView>
          ))
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  title: {
    marginBottom: 8,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  recordButtonActive: {
    backgroundColor: '#d32f2f',
  },
  recordButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  recordButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  recordingIndicator: {
    fontSize: 16,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    opacity: 0.6,
    lineHeight: 24,
  },
  memoCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(10, 126, 164, 0.2)',
  },
  memoText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  memoTimestamp: {
    fontSize: 12,
    opacity: 0.6,
  },
});
