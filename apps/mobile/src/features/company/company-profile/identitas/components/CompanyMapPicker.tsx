import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, PROVIDER_GOOGLE, type MapPressEvent } from 'react-native-maps';
import { useTheme } from '@/theme';

const INDONESIA_CENTER = { latitude: -2.5489, longitude: 118.0149 };

type Props = {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
};

export function CompanyMapPicker({ latitude, longitude, onChange }: Props) {
  const { tokens, palette } = useTheme();
  const hasLocation = latitude != null && longitude != null;
  const center = useMemo(() => hasLocation ? { latitude: latitude!, longitude: longitude! } : INDONESIA_CENTER, [hasLocation, latitude, longitude]);
  const handleMapPress = (event: MapPressEvent) => onChange(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude);
  const mapsReady = Boolean(Constants.expoConfig?.extra?.googleMapsConfigured);

  return <View style={[styles.container, { borderColor: tokens.borderSoft }]}>
    {mapsReady ? <MapView
      accessibilityLabel="Pilih lokasi perusahaan pada peta Google"
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={{ ...center, latitudeDelta: hasLocation ? 0.012 : 30, longitudeDelta: hasLocation ? 0.012 : 30 }}
      onPress={handleMapPress}
      showsCompass
      showsScale
      showsPointsOfInterests={false}
      toolbarEnabled={false}
    >
      {hasLocation && <Marker coordinate={{ latitude: latitude!, longitude: longitude! }} draggable onDragEnd={(event) => onChange(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)} pinColor={palette.primary} />}
    </MapView> : <View style={[styles.mapUnavailable, { backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.locationTitle, { color: tokens.foreground }]}>Google Maps belum dikonfigurasi</Text><Text style={[styles.coordinates, { color: tokens.textSoft }]}>Tambahkan GOOGLE_MAPS_API_KEY ke konfigurasi mobile untuk memilih titik peta.</Text></View>}
    <View style={[styles.footer, { backgroundColor: tokens.card }]}>
      <View style={styles.footerCopy}>
        <Text style={[styles.locationTitle, { color: tokens.foreground }]}>{hasLocation ? 'Koordinat lokasi tersimpan' : mapsReady ? 'Ketuk peta untuk memilih lokasi' : 'Lokasi peta belum dipilih'}</Text>
        <Text style={[styles.coordinates, { color: tokens.textSoft }]}>{hasLocation ? `${latitude!.toFixed(6)}, ${longitude!.toFixed(6)}` : mapsReady ? 'Geser peta ke lokasi, lalu ketuk untuk meletakkan pin.' : 'Google Maps perlu dikonfigurasi untuk memilih titik.'}</Text>
      </View>
      <Text style={[styles.attribution, { color: tokens.textSoft }]}>Google Maps</Text>
    </View>
  </View>;
}

const styles = StyleSheet.create({ container: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 }, map: { height: 220, width: '100%' }, mapUnavailable: { height: 220, justifyContent: 'center', gap: 5, paddingHorizontal: 18 }, footer: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7 }, footerCopy: { flex: 1, gap: 2 }, locationTitle: { fontSize: 9, fontWeight: '800' }, coordinates: { fontSize: 8, lineHeight: 12 }, attribution: { fontSize: 7 } });
