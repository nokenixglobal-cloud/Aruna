//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\utils\notification-sound.ts
//==============================================================================
export type NotificationSoundType = "soft_chime" | "double_chime" | "warm_bell" | "gentle_ping";

export const NOTIFICATION_SOUND_OPTIONS: Array<{
  value: NotificationSoundType;
  label: string;
  description: string;
}> = [
  { value: "soft_chime", label: "Lonceng lembut", description: "Dua nada singkat yang tenang." },
  { value: "double_chime", label: "Denting ganda", description: "Dua denting cerah untuk pengingat yang jelas." },
  { value: "warm_bell", label: "Lonceng hangat", description: "Nada tunggal dengan resonansi lebih dalam." },
  { value: "gentle_ping", label: "Ping halus", description: "Satu nada ringan dan paling singkat." },
];

let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return null;
  audioContext ??= new Context();
  return audioContext;
}

export function unlockNotificationAudio() {
  const context = getAudioContext();
  if (context?.state === "suspended") void context.resume().catch(() => undefined);
}

function scheduleTone(context: AudioContext, frequency: number, start: number, duration: number, volume: number, type: OscillatorType = "sine") {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playNotificationSound(sound: NotificationSoundType) {
  try {
    const context = getAudioContext();
    if (!context) return false;
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    const start = context.currentTime + 0.025;
    if (sound === "soft_chime") {
      scheduleTone(context, 659.25, start, 0.24, 0.17);
      scheduleTone(context, 880, start + 0.13, 0.28, 0.15);
    } else if (sound === "double_chime") {
      scheduleTone(context, 784, start, 0.16, 0.16);
      scheduleTone(context, 1046.5, start + 0.11, 0.2, 0.14);
    } else if (sound === "warm_bell") {
      scheduleTone(context, 523.25, start, 0.38, 0.18, "triangle");
      scheduleTone(context, 784, start, 0.3, 0.045);
      scheduleTone(context, 1046.5, start, 0.22, 0.025);
    } else {
      scheduleTone(context, 587.33, start, 0.15, 0.14);
    }
    return true;
  } catch {
    return false;
  }
}
