//=======================================================================
//apps\mobile\src\features\marketplace\chat\components\ChatUserAvatar.tsx
//=======================================================================
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { API_ORIGIN } from '@/lib/api';
import { useTheme } from '@/theme';

export function ChatUserAvatar({ name, uri, size = 40 }: { name: string; uri?: string | null; size?: number }) {
  const { palette, tokens } = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const imageUri = resolveChatAvatarUrl(uri);
  useEffect(() => setImageFailed(false), [imageUri]);
  const initial = name.trim().charAt(0).toLocaleUpperCase('id-ID') || 'P';

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: tokens.primarySoft, borderColor: tokens.border }]}>
      {imageUri && !imageFailed
        ? <Image source={{ uri: imageUri }} resizeMode="cover" onError={() => setImageFailed(true)} style={styles.image} />
        : <Text style={[styles.initial, { color: palette.primary, fontSize: Math.max(12, size * 0.36) }]}>{initial}</Text>}
    </View>
  );
}

function resolveChatAvatarUrl(value?: string | null) {
  if (!value) return undefined;
  if (/^data:/i.test(value)) return value;
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return value;
    } catch {
      return value;
    }
  }
  return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`;
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  image: { width: '100%', height: '100%' },
  initial: { fontWeight: '800' },
});
