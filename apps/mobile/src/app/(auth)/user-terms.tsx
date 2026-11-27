//=========================================
//apps\mobile\src\app\(auth)\user-terms.tsx
//=========================================

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { acceptTerms } from '@/lib/auth-flow-storage';
import { useTheme } from '@/theme';

const terms = [
  {
    title: 'Pendahuluan',
    paragraphs: [
      'Aruna adalah platform digital yang menghubungkan pelaku usaha, pembeli, dan mitra dalam satu ekosistem terintegrasi untuk mendukung pertumbuhan bisnis yang berkelanjutan.',
      'Melalui Aruna, pengguna dapat mengelola usaha, melakukan transaksi, membangun jaringan, serta mengakses berbagai layanan pendukung secara lebih mudah, efisien, dan transparan.',
      'Platform ini dirancang untuk memberikan pengalaman yang aman dan profesional dengan mengutamakan kejelasan data, perlindungan informasi, serta kepercayaan antar seluruh pihak yang terlibat.',
      'Dengan menggunakan Aruna, Anda menyatakan telah membaca, memahami, dan menyetujui seluruh ketentuan serta kebijakan yang berlaku di dalam sistem ini.',
      'Kepatuhan terhadap ketentuan tersebut diperlukan demi menjaga keamanan, kenyamanan, dan keberlangsungan ekosistem Aruna bagi seluruh pengguna.',
    ],
  },
  {
    title: 'Hak & Kewajiban Pengguna',
    bullets: [
      'Memberikan data dan informasi yang benar, akurat, serta dapat dipertanggungjawabkan sesuai dengan kondisi sebenarnya.',
      'Menjaga kerahasiaan akun, kata sandi, serta seluruh kredensial akses agar tidak digunakan oleh pihak yang tidak berwenang.',
      'Menggunakan platform Aruna sesuai dengan tujuan dan fungsi yang telah ditetapkan tanpa melakukan penyalahgunaan sistem.',
      'Tidak melakukan aktivitas yang melanggar hukum, menipu, merugikan, atau berpotensi membahayakan pihak lain.',
      'Menghormati hak, privasi, dan kepentingan pengguna lain dalam setiap interaksi dan transaksi yang dilakukan melalui platform.',
      'Tidak mengunggah, menyebarkan, atau memperjualbelikan konten yang mengandung unsur terlarang, menyesatkan, atau tidak pantas.',
      'Bersedia mematuhi seluruh kebijakan, ketentuan layanan, serta peraturan yang berlaku dalam ekosistem Aruna.',
    ],
  },
  {
    title: 'Privasi & Perlindungan Data',
    paragraphs: [
      'Aruna berkomitmen untuk melindungi dan menjaga kerahasiaan data pribadi setiap pengguna sebagai bagian dari tanggung jawab dalam menyediakan layanan digital yang aman dan terpercaya.',
      'Seluruh pengelolaan data pribadi dilakukan sesuai dengan peraturan perundang-undangan yang berlaku serta kebijakan internal yang mengatur standar perlindungan dan keamanan informasi.',
      'Data yang dikumpulkan oleh Aruna digunakan secara terbatas dan proporsional hanya untuk kepentingan operasional layanan, peningkatan kualitas sistem, serta pengembangan fitur yang relevan bagi pengguna.',
      'Aruna tidak akan membagikan, menjual, atau menyebarluaskan data pribadi pengguna kepada pihak ketiga tanpa persetujuan yang sah, kecuali diwajibkan oleh ketentuan hukum atau perintah otoritas berwenang.',
      'Pengguna memiliki hak untuk mengetahui, memperbarui, dan menjaga keakuratan data pribadinya agar tetap sesuai dengan kondisi sebenarnya selama menggunakan layanan Aruna.',
    ],
  },
  {
    title: 'Transaksi & Tanggung Jawab',
    paragraphs: [
      'Aruna berperan sebagai platform digital yang berfungsi sebagai fasilitator dalam mempertemukan pelaku usaha, pembeli, dan mitra dalam satu ekosistem terintegrasi.',
      'Setiap transaksi yang terjadi melalui platform Aruna merupakan kesepakatan langsung antara pihak-pihak yang terlibat tanpa mengurangi ketentuan dan tanggung jawab masing-masing.',
      'Aruna tidak bertindak sebagai penjual, pembeli, atau pihak yang mewakili salah satu pihak dalam transaksi, kecuali secara tegas dinyatakan sebaliknya.',
      'Segala risiko, kewajiban, dan konsekuensi yang timbul dari transaksi sepenuhnya menjadi tanggung jawab masing-masing pihak sesuai dengan ketentuan yang telah disepakati bersama.',
      'Pengguna diharapkan untuk memahami, meninjau, dan menyetujui seluruh detail transaksi sebelum melakukan kesepakatan melalui platform Aruna.',
    ],
  },
  {
    title: 'Persetujuan',
    paragraphs: [
      'Dengan mencentang kotak persetujuan di bawah ini, Anda menyatakan telah membaca dan memahami seluruh syarat, ketentuan, serta kebijakan yang berlaku dalam penggunaan platform Aruna.',
      'Persetujuan ini diberikan secara sadar, tanpa paksaan dari pihak mana pun, dan merupakan bentuk kesediaan untuk terikat secara hukum dengan ketentuan yang ditetapkan.',
      'Dengan memberikan persetujuan, Anda bertanggung jawab penuh atas segala aktivitas yang dilakukan melalui akun yang terdaftar atas nama Anda.',
      'Apabila di kemudian hari terjadi pelanggaran terhadap ketentuan yang berlaku, Aruna berhak mengambil tindakan yang dianggap perlu sesuai dengan kebijakan dan peraturan perundang-undangan.',
      'Jika Anda tidak menyetujui sebagian atau seluruh ketentuan yang berlaku, maka Anda disarankan untuk tidak melanjutkan penggunaan layanan Aruna.',
    ],
  },
];

export default function UserTermsScreen() {
  const { palette, tokens } = useTheme();
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);
  const current = terms[step];
  const isLast = step === terms.length - 1;

  const finish = async () => {
    if (!checked) return;
    await acceptTerms();
    if (router.canGoBack()) router.back();
    else router.replace('/register');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <View style={[styles.topBar, { borderBottomColor: tokens.borderSoft }]}>
        <Pressable accessibilityRole="button" onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/register'); }} style={styles.back}>
          <Text style={[styles.backText, { color: palette.primary }]}>‹</Text><Text style={[styles.backLabel, { color: tokens.textSoft }]}>Kembali</Text>
        </Pressable>
        <View style={styles.topTitle}><Text style={[styles.brand, { color: tokens.foreground }]}>Syarat & Ketentuan</Text><Text style={[styles.brandSub, { color: tokens.textSoft }]}>Platform Aruna</Text></View>
        <Text style={[styles.stepCount, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{step + 1}/{terms.length}</Text>
      </View>

      <View style={styles.progressRow}>{terms.map((item, index) => <View key={item.title} style={[styles.progressTrack, { backgroundColor: index <= step ? palette.primary : tokens.borderSoft }]} />)}</View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppCard padding={0} radius={18} style={styles.documentCard}>
          <View style={[styles.documentHeader, { backgroundColor: tokens.surfaceSoft, borderBottomColor: tokens.borderSoft }]}>
            <Text style={[styles.eyebrow, { color: palette.primary }]}>BAGIAN {step + 1}</Text>
            <Text style={[styles.heading, { color: tokens.foreground }]}>{current.title}</Text>
          </View>
          <View style={styles.documentBody}>
            {current.paragraphs?.map((paragraph) => <Text key={paragraph} style={[styles.paragraph, { color: tokens.textSoft }]}>{paragraph}</Text>)}
            {current.bullets?.map((bullet) => <View key={bullet} style={styles.bulletRow}><Text style={[styles.bullet, { color: palette.primary }]}>•</Text><Text style={[styles.paragraph, styles.bulletText, { color: tokens.textSoft }]}>{bullet}</Text></View>)}
            {isLast && <View style={[styles.consent, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}>
              <AppCheckbox checked={checked} onChange={setChecked} label={<Text style={[styles.consentText, { color: tokens.foreground }]}>Saya telah membaca, memahami, dan menyetujui seluruh Syarat & Ketentuan Aruna.</Text>} />
            </View>}
          </View>
        </AppCard>
      </ScrollView>

      <View style={[styles.actions, { borderTopColor: tokens.borderSoft, backgroundColor: tokens.card }]}>
        <AppButton title="Sebelumnya" variant="outline" size="small" disabled={step === 0} onPress={() => setStep((value) => Math.max(0, value - 1))} style={styles.actionButton} />
        <AppButton title={isLast ? 'Setujui & Lanjutkan' : 'Lanjut'} size="small" disabled={isLast && !checked} onPress={() => isLast ? void finish() : setStep((value) => Math.min(terms.length - 1, value + 1))} style={styles.actionButton} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  topBar: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14 },
  back: { minWidth: 68, flexDirection: 'row', alignItems: 'center', gap: 3 },
  backText: { fontSize: 31, lineHeight: 34 },
  backLabel: { fontSize: 10, fontWeight: '600' },
  topTitle: { flex: 1, alignItems: 'center' },
  brand: { fontSize: 13, fontWeight: '800' },
  brandSub: { marginTop: 2, fontSize: 9 },
  stepCount: { minWidth: 42, overflow: 'hidden', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5, textAlign: 'center', fontSize: 10, fontWeight: '700' },
  progressRow: { flexDirection: 'row', gap: 5, paddingHorizontal: 14, paddingTop: 12 },
  progressTrack: { flex: 1, height: 3, borderRadius: 3 },
  content: { flexGrow: 1, padding: 14, paddingBottom: 22 },
  documentCard: { width: '100%', overflow: 'hidden' },
  documentHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 17, paddingVertical: 15 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heading: { marginTop: 4, fontSize: 18, fontWeight: '800' },
  documentBody: { gap: 13, padding: 17 },
  paragraph: { fontSize: 12, lineHeight: 20 },
  bulletRow: { flexDirection: 'row', gap: 8 },
  bullet: { fontSize: 17, lineHeight: 20, fontWeight: '900' },
  bulletText: { flex: 1 },
  consent: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 4 },
  consentText: { fontSize: 11, lineHeight: 17, fontWeight: '600' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, paddingVertical: 10 },
  actionButton: { flex: 1, minHeight: 40 },
});
