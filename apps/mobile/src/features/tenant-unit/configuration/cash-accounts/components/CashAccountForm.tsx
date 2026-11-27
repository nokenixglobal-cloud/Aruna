//===============================================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\components\CashAccountForm.tsx
//===============================================================================================
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { BankPaymentChannel, CashAccountDraft } from '../types/cash-account.types';
import { ACCOUNT_TYPE_OPTIONS, EWALLET_PROVIDER_OPTIONS, PAYMENT_CHANNEL_OPTIONS } from '../utils/cash-account.utils';

type Props = {
  draft: CashAccountDraft;
  onChange: <K extends keyof CashAccountDraft>(field: K, value: CashAccountDraft[K]) => void;
  logoUri: string | null;
  uploadingLogo: boolean;
  onPickLogo: () => void;
  onCaptureLogo: () => void;
  onRemoveLogo: () => void;
};

export function CashAccountForm({ draft, onChange, logoUri, uploadingLogo, onPickLogo, onCaptureLogo, onRemoveLogo }: Props) {
  const { palette, tokens } = useTheme();
  const isBank = draft.accountType === 'BANK';
  const isEwallet = draft.accountType === 'E-WALLET';
  const toggleChannel = (channel: BankPaymentChannel) => {
    const next = draft.paymentChannels.includes(channel)
      ? draft.paymentChannels.filter((item) => item !== channel)
      : [...draft.paymentChannels, channel];
    onChange('paymentChannels', next);
  };

  return <View style={styles.form}>
    <SectionTitle title="Informasi Akun" caption="Tentukan nama, jenis, dan kode akun untuk pencatatan keuangan." />
    <View style={styles.sectionFields}>
      <AppTextInput label="Nama Akun" required value={draft.accountName} onChangeText={(value) => onChange('accountName', value)} placeholder={draft.accountType === 'KAS' ? 'Contoh: Kas Utama' : isBank ? 'Contoh: Rekening Operasional BCA' : 'Contoh: E-Wallet Operasional'} />
      <AppSearchableSelect label="Jenis Akun" required options={ACCOUNT_TYPE_OPTIONS} value={draft.accountType} onValueChange={(value) => onChange('accountType', value as CashAccountDraft['accountType'])} placeholder="Pilih jenis akun" />
      <AppTextInput label="Kode Akun" value={draft.accountCode} onChangeText={(value) => onChange('accountCode', value)} placeholder="Contoh: 1101, 1102, 1201" autoCapitalize="characters" />
    </View>

    {isBank && <>
      <SectionTitle title="Detail Rekening Bank" caption="Informasi rekening yang digunakan sebagai sumber dana." />
      <View style={styles.sectionFields}>
        <AppTextInput label="Nama Bank" value={draft.bankName} onChangeText={(value) => onChange('bankName', value)} placeholder="Contoh: Mandiri, BCA, BRI, BNI" />
        <AppTextInput label="No. Rekening" value={draft.accountNumber} onChangeText={(value) => onChange('accountNumber', value)} placeholder="Contoh: 160001243114" keyboardType="number-pad" />
        <AppTextInput label="Pemilik Rekening" value={draft.accountHolderName} onChangeText={(value) => onChange('accountHolderName', value)} placeholder="Contoh: PT Aruna System" />
      </View>
      <SectionTitle title="Payment Channel" caption="Pilih channel pembayaran yang tersedia melalui rekening ini." />
      <View style={styles.channelList}>
        {PAYMENT_CHANNEL_OPTIONS.map((channel) => {
          const selected = draft.paymentChannels.includes(channel.value);
          return <Pressable key={channel.value} accessibilityRole="checkbox" accessibilityState={{ checked: selected }} onPress={() => toggleChannel(channel.value)} style={[styles.channelOption, { borderColor: selected ? palette.primary : tokens.borderSoft, backgroundColor: selected ? tokens.primarySoft : tokens.card }]}>
            <View style={[styles.checkbox, { borderColor: selected ? palette.primary : tokens.border, backgroundColor: selected ? palette.primary : 'transparent' }]}>{selected && <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={11} tintColor={palette.primaryForeground} />}</View>
            <View style={styles.channelCopy}><Text style={[styles.channelName, { color: tokens.foreground }]}>{channel.label}</Text><Text style={[styles.channelDescription, { color: tokens.textSoft }]}>{channel.description}</Text></View>
          </Pressable>;
        })}
      </View>
    </>}

    {isEwallet && <>
      <SectionTitle title="Detail E-Wallet" caption="Tentukan provider dan identitas akun yang menyimpan saldo." />
      <View style={styles.sectionFields}>
        <AppSearchableSelect label="Provider E-Wallet" required options={EWALLET_PROVIDER_OPTIONS} value={draft.provider} onValueChange={(value) => onChange('provider', value)} placeholder="Pilih provider" searchPlaceholder="Cari provider..." emptyMessage="Provider tidak ditemukan" />
        <AppTextInput label="ID / Nomor Akun" value={draft.accountNumber} onChangeText={(value) => onChange('accountNumber', value)} placeholder="Contoh: 081234567890" keyboardType="phone-pad" />
      </View>
    </>}

    <SectionTitle title={isBank ? 'Logo Bank' : isEwallet ? 'Logo E-Wallet' : 'Logo Akun'} caption="Logo opsional. Ukuran file maksimal 5 MB." />
    <View style={styles.logoSection}>
      <View style={styles.logoPreviewWrap}>
        {uploadingLogo ? <ActivityIndicator color={palette.primary} /> : logoUri ? <Image source={{ uri: logoUri }} resizeMode="contain" style={styles.logoPreview} /> : <View style={[styles.logoPlaceholder, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'photo', android: 'image', web: 'image' }} size={22} tintColor={palette.primary} /></View>}
        <View style={styles.logoCopy}><Text style={[styles.logoTitle, { color: tokens.foreground }]}>{uploadingLogo ? 'Mengunggah logo…' : logoUri ? 'Logo siap digunakan' : 'Belum ada logo'}</Text><Text style={[styles.logoCaption, { color: tokens.textSoft }]}>Format gambar · Maksimal 5 MB</Text></View>
        {!!logoUri && <Pressable accessibilityRole="button" accessibilityLabel="Hapus logo akun" onPress={onRemoveLogo} style={[styles.removeLogo, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={14} tintColor={tokens.textSoft} /></Pressable>}
      </View>
      <View style={styles.logoActions}>
        <AppButton title="Galeri" size="small" variant="outline" disabled={uploadingLogo} onPress={onPickLogo} style={styles.logoAction}><View style={styles.actionContent}><SymbolView name={{ ios: 'photo', android: 'image', web: 'image' }} size={13} tintColor={palette.primary} /><Text style={[styles.actionLabel, { color: palette.primary }]}>Galeri</Text></View></AppButton>
        <AppButton title="Kamera" size="small" variant="outline" disabled={uploadingLogo} onPress={onCaptureLogo} style={styles.logoAction}><View style={styles.actionContent}><SymbolView name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} size={13} tintColor={palette.primary} /><Text style={[styles.actionLabel, { color: palette.primary }]}>Kamera</Text></View></AppButton>
      </View>
    </View>

    <SectionTitle title="Keterangan" caption="Tambahkan catatan singkat untuk membedakan akun." />
    <View style={styles.sectionFields}>
      <AppTextArea label="Keterangan" value={draft.description} onChangeText={(value) => onChange('description', value)} placeholder={draft.accountType === 'KAS' ? 'Contoh: Kas kecil kantor' : isBank ? 'Contoh: Rekening utama untuk operasional' : 'Contoh: E-Wallet untuk transaksi operasional'} minHeight={76} />
    </View>
  </View>;
}

function SectionTitle({ title, caption }: { title: string; caption: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.sectionTitle, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.sectionHeading, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{caption}</Text></View>;
}

const styles = StyleSheet.create({ form: { gap: 13, paddingBottom: 8 }, sectionTitle: { gap: 2, marginTop: 4, paddingBottom: 3, borderBottomWidth: StyleSheet.hairlineWidth }, sectionHeading: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, sectionFields: { gap: 13 }, channelList: { gap: 7 }, channelOption: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 7 }, checkbox: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 5 }, channelCopy: { flex: 1, gap: 2 }, channelName: { fontSize: 9, fontWeight: '800' }, channelDescription: { fontSize: 7, lineHeight: 10 }, logoSection: { gap: 10 }, logoPreviewWrap: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 9 }, logoPreview: { width: 46, height: 46 }, logoPlaceholder: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, logoCopy: { flex: 1, minWidth: 0, gap: 3 }, logoTitle: { fontSize: 9, fontWeight: '800' }, logoCaption: { fontSize: 7 }, removeLogo: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 14 }, logoActions: { flexDirection: 'row', gap: 7 }, logoAction: { flex: 1, justifyContent: 'center', borderRadius: 7 }, actionContent: { flexDirection: 'row', alignItems: 'center', gap: 5 }, actionLabel: { fontSize: 9, fontWeight: '800' } });
