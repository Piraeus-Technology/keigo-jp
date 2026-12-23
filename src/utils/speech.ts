import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

// expo-speech 58 on Android accepts a bare language only. Given 'ja-JP' it falls
// back to the phone's own language and reads the Japanese with the wrong voice.
const speechLanguage = () => (Platform.OS === 'android' ? 'ja' : 'ja-JP');

let speechToken = 0;

// Lightweight pub/sub so a global on-screen indicator can show a visible,
// device-independent response whenever speech is triggered. TTS audio alone is
// invisible and unavailable on many devices (e.g. no ja-JP voice installed),
// which makes a speak control read as "unresponsive".
type StartListener = (text: string) => void;
const startListeners = new Set<StartListener>();
const playbackStartListeners = new Set<() => void>();
const endListeners = new Set<() => void>();

export function onSpeechStart(listener: StartListener): () => void {
  startListeners.add(listener);
  return () => {
    startListeners.delete(listener);
  };
}

export function onSpeechEnd(listener: () => void): () => void {
  endListeners.add(listener);
  return () => {
    endListeners.delete(listener);
  };
}

export function onSpeechPlaybackStart(listener: () => void): () => void {
  playbackStartListeners.add(listener);
  return () => {
    playbackStartListeners.delete(listener);
  };
}

function emitStart(text: string) {
  startListeners.forEach((l) => {
    try {
      l(text);
    } catch {
      /* ignore listener errors */
    }
  });
}

function emitEnd() {
  endListeners.forEach((l) => {
    try {
      l();
    } catch {
      /* ignore listener errors */
    }
  });
}

function emitPlaybackStart() {
  playbackStartListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      /* ignore listener errors */
    }
  });
}

export async function isSpeechPlaying(): Promise<boolean> {
  try {
    return await Speech.isSpeakingAsync();
  } catch {
    return false;
  }
}

export function speak(text: string) {
  const token = ++speechToken;
  // Notify synchronously so UI feedback appears the instant the control is
  // tapped, regardless of whether audio actually plays.
  emitStart(text);
  Promise.resolve(Speech.stop())
    .catch(() => undefined)
    .then(() => {
      if (token !== speechToken) return;
      Speech.speak(text, {
        language: speechLanguage(),
        rate: 0.85,
        onStart: () => {
          if (token === speechToken) emitPlaybackStart();
        },
        onDone: () => {
          if (token === speechToken) emitEnd();
        },
        onStopped: () => {
          if (token === speechToken) emitEnd();
        },
        onError: (error) => {
          console.warn('Speech playback failed:', error);
          if (token === speechToken) emitEnd();
        },
      });
    })
    .catch((error) => {
      console.warn('Speech playback failed:', error);
      if (token === speechToken) emitEnd();
    });
}

export function stopSpeech() {
  speechToken++;
  emitEnd();
  Promise.resolve(Speech.stop()).catch(() => undefined);
}
