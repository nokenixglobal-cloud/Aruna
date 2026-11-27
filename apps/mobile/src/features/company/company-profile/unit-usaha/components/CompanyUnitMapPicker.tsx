import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, PROVIDER_GOOGLE, type MapPressEvent } from 'react-native-maps';
import { useTheme } from '@/theme';

const INDONESIA_CENTER = { latitude: -2.5489, longitude: 118.0149 };

type Props = {
  latitude?: number | string | null;
  longitude?: number | string | null;
  onChange?: (latitude: number, longitude: number) => void;
};

export function CompanyUnitMapPicker({ latitude, longitude, onChange }: Props) {
  const { tokens, palette } = useTheme();
  const lat = toCoordinate(latitude);
  const lng = toCoordinate(longitude);
  const hasLocation = lat != null && lng != null;
  const center = useMemo(() => hasLocation ? { latitude: lat!, longitude: lng! } : INDONESIA_CENTER, [hasLocation, lat, lng]);
  const mapsReady = Boolean(Constants.expoConfig?.extra?.googleMapsConfigured);
  const setPoint = (event: MapPressEvent) => onChange?.(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude);

  return <View style={[styles.container, { borderColor: tokens.borderSoft }]}>
    {mapsReady ? <MapView
      accessibilityLabel="Pilih titik lokasi unit usaha pada peta Google"
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={{ ...center, latitudeDelta: hasLocation ? 0.012 : 30, longitudeDelta: hasLocation ? 0.012 : 30 }}
      onPress={onChange ? setPoint : undefined}
      scrollEnabled={Boolean(onChange)}
      zoomEnabled={Boolean(onChange)}
      showsCompass
      showsScale
      showsPointsOfInterests={false}
      toolbarEnabled={false}
    >
      {hasLocation && <Marker coordinate={{ latitude: lat!, longitude: lng! }} draggable={Boolean(onChange)} onDragEnd={onChange ? (event) => onChange(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude) : undefined} pinColor={palette.primary} />}
    </MapView> : <View style={[styles.mapUnavailable, { backgroundColor: tokens.surfaceSoft }]}>
      <Text style={[styles.locationTitle, { color: tokens.foreground }]}>Google Maps belum dikonfigurasi</Text>
      <Text style={[styles.coordinates, { color: tokens.textSoft }]}>Tambahkan GOOGLE_MAPS_API_KEY pada konfigurasi mobile untuk memilih titik peta.</Text>
    </View>}
    <View style={[styles.footer, { backgroundColor: tokens.card }]}>
      <View style={styles.footerCopy}>
        <Text style={[styles.locationTitle, { color: tokens.foreground }]}>{hasLocation ? 'Titik pickup unit' : mapsReady ? 'Pilih titik pickup pada peta' : 'Titik peta belum dipilih'}</Text>
        <Text style={[styles.coordinates, { color: tokens.textSoft }]}>{hasLocation ? `${lat!.toFixed(6)}, ${lng!.toFixed(6)}` : mapsReady ? 'Ketuk peta untuk menaruh pin, atau geser pin ke lokasi yang tepat.' : 'Peta dapat digunakan setelah Google Maps dikonfigurasi.'}</Text>
      </View>
      <Text style={[styles.attribution, { color: tokens.textSoft }]}>Google Maps</Text>
    </View>
  </View>;
}

function toCoordinate(value?: number | string | null) {
  if (value == null || String(value).trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const styles = StyleSheet.create({ container: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 }, map: { height: 220, width: '100%' }, mapUnavailable: { height: 150, justifyContent: 'center', gap: 5, paddingHorizontal: 18 }, footer: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7 }, footerCopy: { flex: 1, gap: 2 }, locationTitle: { fontSize: 9, fontWeight: '800' }, coordinates: { fontSize: 8, lineHeight: 12 }, attribution: { fontSize: 7 } });
