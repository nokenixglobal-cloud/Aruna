//======================================================
//apps\mobile\src\components\ui\forms\AppUploadField.tsx
//======================================================

import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { SymbolView } from 'expo-symbols';
import { Camera, Clapperboard, Images, Video } from 'lucide-react-native';
import { FormFieldShell } from './FormFieldShell';

export type AppUploadAsset = {
  id?: string;
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
  kind?: 'image' | 'document';
};

export type AppUploadFieldProps = {
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
  required?: boolean;
  helperText?: string;
  error?: string;
  buttonLabel?: string;
  acceptLabel?: string;
  value: AppUploadAsset[];
  onPick: () => void | Promise<void>;
  onCapture?: () => void | Promise<void>;
  captureButtonLabel?: string;
  iconOnlyActions?: boolean;
  mediaKind?: 'photo' | 'video';
  preview?: ReactNode;
  allowReplace?: boolean;
  onRemove?: (asset: AppUploadAsset, index: number) => void;
  maxFiles?: number;
  disabled?: boolean;
  presentation?: 'list' | 'grid';
  style?: StyleProp<ViewStyle>;
};

/** Generic attachment surface. The feature supplies its native picker and upload handler. */
export function AppUploadField({
  label = 'Lampiran',
  labelStyle,
  required,
  helperText,
  error,
  buttonLabel = 'Pilih file',
  acceptLabel,
  value,
  onPick,
  onCapture,
  captureButtonLabel,
  iconOnlyActions = label === 'Foto produk' || label === 'Video produk',
  mediaKind = label === 'Video produk' ? 'video' : 'photo',
  preview,
  allowReplace = false,
  onRemove,
  maxFiles = 8,
  disabled = false,
  presentation = 'list',
  style,
}: AppUploadFieldProps) {
  const { palette, tokens } = useTheme();
  const canAdd = !disabled && (allowReplace || value.length < maxFiles);
  const hint = [helperText, acceptLabel, `${value.length}/${maxFiles} file`].filter(Boolean).join(' · ');

  return (
    <FormFieldShell label={label} labelStyle={labelStyle} required={required} error={error} helperText={hint} style={style}>
      <View style={iconOnlyActions ? styles.iconActions : styles.actions}>
        {iconOnlyActions ? <AppIconButton label={buttonLabel} variant="secondary" size="small" onPress={() => { if (canAdd) void onPick(); }} style={[styles.actionIconButton, !canAdd && styles.disabledIconButton]}>{mediaKind === 'video' ? <Clapperboard size={20} color={palette.primary} strokeWidth={2} /> : <Images size={20} color={palette.primary} strokeWidth={2} />}</AppIconButton> : <AppButton title={buttonLabel} variant="outline" size="small" disabled={!canAdd} onPress={() => { void onPick(); }} style={styles.actionButton} />}
        {onCapture && (iconOnlyActions ? <AppIconButton label={captureButtonLabel ?? 'Ambil dengan kamera'} variant="primary" size="small" onPress={() => { if (canAdd) void onCapture(); }} style={[styles.actionIconButton, !canAdd && styles.disabledIconButton]}>{mediaKind === 'video' ? <Video size={20} color="#FFFFFF" strokeWidth={2} /> : <Camera size={20} color="#FFFFFF" strokeWidth={2} />}</AppIconButton> : <AppButton title={captureButtonLabel ?? 'Ambil dengan kamera'} variant="secondary" size="small" disabled={!canAdd} onPress={() => { void onCapture(); }} style={styles.actionButton} />)}
      </View>
      {preview}
      {value.length > 0 && <View style={presentation === 'grid' ? styles.gallery : styles.fileList}>
        {value.map((asset, index) => {
          const isImage = asset.kind === 'image' || asset.mimeType?.startsWith('image/');
          return presentation === 'grid' ? (
            <View key={asset.id ?? `${asset.uri}-${index}`} style={styles.galleryItem}>
              {isImage && asset.uri ? <Image source={{ uri: asset.uri }} resizeMode="cover" style={[styles.thumbnail, { backgroundColor: tokens.surfaceSoft }]} /> : <View style={[styles.fileThumbnail, { backgroundColor: tokens.surfaceSoft }]}><Text style={{ color: palette.primary }}>▤</Text></View>}
              <Text numberOfLines={1} style={[styles.galleryName, { color: tokens.foreground }]}>{asset.name}</Text>
              {onRemove && <AppIconButton label={`Hapus ${asset.name}`} size="small" variant="secondary" onPress={() => onRemove(asset, index)} style={styles.removeBadge}><SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={12} tintColor={palette.danger} /></AppIconButton>}
            </View>
          ) : (
            <View key={asset.id ?? `${asset.uri}-${index}`} style={[styles.fileRow, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
              <View style={[styles.fileIcon, { backgroundColor: tokens.card }]}><Text style={[styles.fileIconText, { color: palette.primary }]}>{isImage ? '▧' : '▤'}</Text></View>
              <View style={styles.fileCopy}><Text numberOfLines={1} style={[styles.fileName, { color: tokens.foreground }]}>{asset.name}</Text><Text style={[styles.fileMeta, { color: tokens.textSoft }]}>{formatFileSize(asset.size)}</Text></View>
              {onRemove && <AppIconButton label={`Hapus ${asset.name}`} size="small" variant="secondary" onPress={() => onRemove(asset, index)} style={styles.removeButton}><SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={13} tintColor={palette.danger} /></AppIconButton>}
            </View>
          );
        })}
      </View>}
    </FormFieldShell>
  );
}

function formatFileSize(size?: number | null) {
  if (!size || size <= 0) return 'File terlampir';
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 7 },
  iconActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionButton: { flex: 1 },
  actionIconButton: { width: 42, minWidth: 42, height: 42, minHeight: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 0, paddingVertical: 0, borderRadius: 13 },
  disabledIconButton: { opacity: 0.45 },
  fileList: { gap: 7 },
  fileRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
  fileIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  fileIconText: { fontSize: 17, fontWeight: '700' },
  fileCopy: { flex: 1, minWidth: 0 },
  fileName: { fontSize: 11, fontWeight: '700' },
  fileMeta: { marginTop: 3, fontSize: 9 },
  removeButton: { width: 30, minWidth: 30, height: 30, minHeight: 30, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 0, paddingVertical: 0, borderRadius: 15 },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  galleryItem: { position: 'relative', width: '31.5%', minWidth: 74 },
  thumbnail: { width: '100%', aspectRatio: 1, borderRadius: 11 },
  fileThumbnail: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  galleryName: { marginTop: 4, fontSize: 9 },
  removeBadge: { position: 'absolute', top: 5, right: 5, width: 27, minWidth: 27, height: 27, minHeight: 27, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 0, paddingVertical: 0, borderRadius: 14 },
});
