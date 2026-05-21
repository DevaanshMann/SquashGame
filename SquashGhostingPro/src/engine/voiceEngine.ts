import * as Speech from 'expo-speech';

export type VoiceGender = 'male' | 'female';

let voiceEnabled = true;
let voiceRate = 0.9;
let selectedVoice: string | undefined;

export function setVoiceEnabled(enabled: boolean) {
  voiceEnabled = enabled;
}

export function setVoiceRate(rate: number) {
  voiceRate = rate;
}

export async function initVoice(language = 'en-US', gender: VoiceGender = 'female') {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const filtered = voices.filter(v =>
      v.language?.startsWith('en') &&
      (gender === 'female'
        ? /female|woman|girl|zira|samantha|victoria|karen|moira|veena|tessa|fiona|allison/i.test(v.name || v.identifier)
        : /male|man|alex|daniel|fred|lee|rishi|oliver/i.test(v.name || v.identifier))
    );
    selectedVoice = filtered[0]?.identifier;
  } catch {
    selectedVoice = undefined;
  }
}

export function speak(text: string, onDone?: () => void) {
  if (!voiceEnabled) {
    onDone?.();
    return;
  }
  Speech.stop().then(() => {
    Speech.speak(text, {
      rate: voiceRate,
      pitch: 1.0,
      voice: selectedVoice,
      onDone,
      onError: () => onDone?.(),
    });
  });
}

export function stopSpeech() {
  Speech.stop();
}

export const VOICE_RATES: Record<string, number> = {
  slow:      0.7,
  natural:   0.9,
  explosive: 1.2,
};
