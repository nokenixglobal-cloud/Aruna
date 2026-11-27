import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, PROVIDER_GOOGLE, type MapPressEvent } from 'react-native-maps';
import { useTheme } from '@/theme';

const INDONESIA_CENTER = { latitude: -2.5489, longitude: 118.0149 };

type Props = {
  latitude?: number | null;
  longitude?: number | null;
  onChange: (latitude: number, longitude: number) => void;
  accessibilityLabel?: string;
  emptyHint?: string;
};

export function AppMapPicker({ latitude, longitude, onChange, accessibilityLabel = 'Pilih titik alamat pengiriman pada peta', emptyHint = 'Ketuk peta atau geser pin ke lokasi alamat.' }: Props) {
  const { tokens, palette } = useTheme();
  const hasLocation = latitude != null && longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude);
  const center = useMemo(() => hasLocation ? { latitude: latitude!, longitude: longitude! } : INDONESIA_CENTER, [hasLocation, latitude, longitude]);
  const mapsReady = Boolean(Constants.expoConfig?.extra?.googleMapsConfigured);
  const setPoint = (event: MapPressEvent) => onChange(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude);

  return <View style={[styles.container, { borderColor: tokens.borderSoft }]}>
    {mapsReady ? <MapView
      accessibilityLabel={accessibilityLabel}
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={{ ...center, latitudeDelta: hasLocation ? 0.012 : 30, longitudeDelta: hasLocation ? 0.012 : 30 }}
      onPress={setPoint}
      scrollEnabled
      zoomEnabled
      showsCompass
      showsScale
      showsPointsOfInterests={false}
      toolbarEnabled={false}
    >
      {hasLocation && <Marker coordinate={center} draggable onDragEnd={(event) => onChange(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)} pinColor={palette.primary} />}
    </MapView> : <View style={[styles.unavailable, { backgroundColor: tokens.surfaceSoft }]}>
      <Text style={[styles.title, { color: tokens.foreground }]}>Google Maps belum dikonfigurasi</Text>
      <Text style={[styles.copy, { color: tokens.textSoft }]}>Atur GOOGLE_MAPS_API_KEY mobile untuk memilih titik alamat.</Text>
    </View>}
    <View style={[styles.footer, { backgroundColor: tokens.card }]}>
      <Text style={[styles.copy, { color: tokens.textSoft }]}>{hasLocation ? `${latitude!.toFixed(6)}, ${longitude!.toFixed(6)}` : mapsReady ? emptyHint : 'Titik lokasi wajib dipilih setelah peta tersedia.'}</Text>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 },
  map: { height: 220, width: '100%' },
  unavailable: { height: 150, justifyContent: 'center', gap: 5, paddingHorizontal: 18 },
  title: { fontSize: 10, fontWeight: '800' },
  copy: { fontSize: 9, lineHeight: 14 },
  footer: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 7 },
});
