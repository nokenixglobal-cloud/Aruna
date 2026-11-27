//================================================
//apps\web\app\admin\master\notifications\page.tsx
//================================================
"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, Check, CircleOff, Link2, Mail, MessageCircle, Pencil, Send, Smartphone, X } from "lucide-react";
import AdminGuard from "../../adminGuard";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import TextInput from "@/components/ui/forms/TextInput";
import Toggle from "@/components/ui/forms/Toggle";

const endpoint = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}/pengaturan/notifications/settings`;

const channels = [
  { key: "email", name: "Email", description: "Server SMTP dan identitas pengirim.", icon: Mail, fields: [
    { key: "smtp_host", label: "Host SMTP", placeholder: "smtp.example.com" },
    { key: "smtp_port", label: "Port SMTP", placeholder: "587", type: "number" },
    { key: "smtp_username", label: "Nama Pengguna SMTP", placeholder: "notifikasi@example.com" },
    { key: "smtp_password", label: "Kata Sandi SMTP", placeholder: "Masukkan kata sandi", type: "password" },
    { key: "sender_name", label: "Nama Pengirim", placeholder: "Aruna System" },
    { key: "sender_email", label: "Email Pengirim", placeholder: "notifikasi@example.com", type: "email" },
  ] },
  { key: "whatsapp", name: "WhatsApp", description: "Kredensial untuk penyedia WhatsApp.", icon: MessageCircle, fields: [
    { key: "whatsapp_api_key", label: "API Key WhatsApp", placeholder: "Masukkan API key", type: "password" },
  ] },
  { key: "telegram", name: "Telegram", description: "Token bot Telegram untuk notifikasi.", icon: Send, fields: [
    { key: "telegram_bot_token", label: "Token Bot Telegram", placeholder: "Masukkan token bot", type: "password" },
  ] },
  { key: "fcm", name: "Push (FCM)", description: "Kredensial Firebase Cloud Messaging.", icon: Smartphone, fields: [
    { key: "fcm_server_key", label: "FCM Server Key", placeholder: "Masukkan server key", type: "password" },
  ] },
  { key: "webhook", name: "Webhook", description: "Alamat tujuan untuk integrasi aplikasi.", icon: Link2, fields: [
    { key: "webhook_url", label: "URL Webhook", placeholder: "https://example.com/webhook", type: "url" },
  ] },
] as const;

type Channel = (typeof channels)[number];
type Field = Channel["fields"][number];
type Settings = Record<string, string | boolean | number | null | undefined>;
type Draft = Record<string, string | boolean | number>;

function isPrivateField(field: Field) {
  return ("type" in field && field.type === "password") || field.key === "webhook_url";
}

async function requestSettings(payload?: Draft): Promise<Settings> {
  const response = await fetch(payload ? `${endpoint}/update` : endpoint, {
    method: payload ? "POST" : "GET",
    credentials: "include",
    cache: "no-store",
    headers: payload ? { "Content-Type": "application/json" } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error("Pengaturan kanal hanya dapat diakses oleh Super Admin.");
  }
  if (!response.ok) {
    throw new Error(payload ? "Pengaturan gagal disimpan. Periksa isian dan coba lagi." : "Pengaturan kanal gagal dimuat.");
  }
  return response.json();
}

function NotificationSettings() {
  const router = useRouter();
  const formId = useId();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedChannel, setSavedChannel] = useState("");

  useEffect(() => {
    let current = true;

    requestSettings()
      .then((result) => { if (current) setSettings(result); })
      .catch((error: unknown) => {
        if (current) setLoadError(error instanceof Error ? error.message : "Pengaturan kanal gagal dimuat.");
      });

    return () => { current = false; };
  }, [loadAttempt]);

  const activeCount = channels.filter(({ key }) => settings?.[`enable_${key}`] === true).length;

  function openChannel(selected: Channel) {
    if (!settings) return;

    const values: Draft = { [`enable_${selected.key}`]: settings[`enable_${selected.key}`] === true };
    if (selected.key === "email") values.smtp_secure = settings.smtp_secure === true;
    for (const field of selected.fields) {
      values[field.key] = isPrivateField(field) ? "" : String(settings[field.key] ?? "");
    }
    setDraft(values);
    setSaveError("");
    setSavedChannel("");
    setChannel(selected);
  }

  function setValue(key: string, value: string | boolean) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function closeChannel() {
    if (saving) return;
    setChannel(null);
    setDraft({});
  }

  async function saveChannel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!channel || saving) return;

    const payload: Draft = { [`enable_${channel.key}`]: draft[`enable_${channel.key}`] === true };
    if (channel.key === "email") payload.smtp_secure = draft.smtp_secure === true;
    for (const field of channel.fields) {
      const value = String(draft[field.key] ?? "").trim();
      if (isPrivateField(field) && !value) continue;
      payload[field.key] = field.key === "smtp_port" ? Number(value || 587) : value;
    }

    setSaving(true);
    setSaveError("");
    try {
      setSettings(await requestSettings(payload));
      setSavedChannel(channel.name);
      setChannel(null);
      setDraft({});
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Pengaturan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="Notifikasi & Pesan"
        subtitle="Kelola pengaturan saluran notifikasi sistem Aruna."
        icon={Bell}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/master")}>
            Kembali
          </ActionButton>
        }
      />

      {loadError ? (
        <GlassCard className="space-y-3 p-5">
          <p role="alert" className="text-sm text-[var(--danger)]">{loadError}</p>
          <ActionButton variant="outline" size="sm" onClick={() => {
            setLoadError("");
            setLoadAttempt((count) => count + 1);
          }}>Muat Ulang</ActionButton>
        </GlassCard>
      ) : !settings ? (
        <p role="status" className="py-6 text-sm text-[var(--text-soft)]">Memuat pengaturan notifikasi...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryCard icon={<Bell size={21} />} title="Total Kanal" value={channels.length} description="Saluran yang bisa dikonfigurasi" />
            <SummaryCard icon={<Check size={21} />} title="Diaktifkan" value={activeCount} description="Kanal yang diaktifkan dalam pengaturan" tone="success" />
            <SummaryCard icon={<CircleOff size={21} />} title="Nonaktif" value={channels.length - activeCount} description="Kanal yang dinonaktifkan" />
          </div>

          {savedChannel && <p role="status" className="rounded-xl bg-[var(--surface-soft)] px-4 py-3 text-sm text-[var(--success)]">Pengaturan {savedChannel} berhasil disimpan.</p>}

          <GlassCard className="!p-0">
            <div className="border-b border-[var(--border-soft)] px-4 py-5 sm:px-6">
              <SectionTitle title="Saluran Notifikasi" subtitle="Pilih kanal untuk mengatur kredensial dan statusnya." icon={<Bell size={20} className="text-[var(--primary)]" />} divider={false} className="!mb-0" />
            </div>
            <ul className="divide-y divide-[var(--border-soft)]">
              {channels.map((item) => (
                <li key={item.key} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><item.icon size={17} aria-hidden="true" /></span>
                  <div className="min-w-28 flex-1">
                    <p className="text-sm font-semibold text-[var(--fg)]">{item.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-soft)]">{item.description}</p>
                  </div>
                  <StatusPill active={settings[`enable_${item.key}`] === true} size="xs" />
                  <ActionButton variant="outline" size="sm" icon={Pencil} onClick={() => openChannel(item)} aria-label={`Atur ${item.name}`}>Atur</ActionButton>
                </li>
              ))}
            </ul>
          </GlassCard>
        </>
      )}

      {channel && (
        <Drawer
          open
          onClose={closeChannel}
          size="md"
          title={`Atur ${channel.name}`}
          description={channel.description}
          showClose={!saving}
          closeOnEscape={!saving}
          closeOnOverlayClick={!saving}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={X} fullWidth disabled={saving} onClick={closeChannel}>Batal</ActionButton>
              <ActionButton type="submit" form={formId} icon={Check} fullWidth loading={saving} disabled={saving}>Simpan</ActionButton>
            </div>
          }
        >
          <form id={formId} onSubmit={saveChannel} className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-soft)] px-4 py-3">
              <span className="text-sm font-semibold text-[var(--fg)]">Aktifkan {channel.name}</span>
              <Toggle label={`Aktifkan ${channel.name}`} checked={draft[`enable_${channel.key}`] === true} onCheckedChange={(value) => setValue(`enable_${channel.key}`, value)} disabled={saving} />
            </div>
            {channel.fields.map((field) => (
              <TextInput
                key={field.key}
                label={field.label}
                placeholder={field.placeholder}
                type={"type" in field ? field.type : "text"}
                min={field.key === "smtp_port" ? 1 : undefined}
                max={field.key === "smtp_port" ? 65535 : undefined}
                helperText={isPrivateField(field) && settings?.[`has_${field.key}`] === true
                  ? "Sudah tersimpan. Kosongkan kolom ini untuk mempertahankan nilai lama."
                  : undefined}
                value={String(draft[field.key] ?? "")}
                onChange={(value) => setValue(field.key, value)}
                disabled={saving}
                autoComplete={isPrivateField(field) ? "new-password" : undefined}
              />
            ))}
            {channel.key === "email" && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--fg)]">Gunakan TLS langsung (implicit TLS)</span>
                <Toggle label="Gunakan TLS langsung" checked={draft.smtp_secure === true} onCheckedChange={(value) => setValue("smtp_secure", value)} disabled={saving} />
              </div>
            )}
            {saveError && <p role="alert" className="text-sm text-[var(--danger)]">{saveError}</p>}
          </form>
        </Drawer>
      )}
    </div>
  );
}

export default function NotificationSettingsPage() {
  return <AdminGuard><NotificationSettings /></AdminGuard>;
}
