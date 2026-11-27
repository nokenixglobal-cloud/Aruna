//==================================================================
//apps\mobile\src\components\dashboard\DashboardAccordionSection.tsx
//==================================================================
import { useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';

type DashboardAccordionSectionProps = PropsWithChildren<{
  title: string;
  description: string;
  summary?: string;
  defaultOpen?: boolean;
}>;

export function DashboardAccordionSection({ title, description, summary, defaultOpen = false, children }: DashboardAccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { palette, tokens } = useTheme();
  return (
    <AppCard padding={0} radius={5}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((value) => !value)} style={styles.header}>
        <View style={[styles.accent, { backgroundColor: palette.primary }]} />
        <View style={styles.copy}>
          <Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
          <Text numberOfLines={1} style={[styles.description, { color: tokens.textSoft }]}>{description}</Text>
        </View>
        {!!summary && <Text numberOfLines={1} style={[styles.summary, { color: palette.primary }]}>{summary}</Text>}
        <Text style={[styles.chevron, { color: tokens.textSoft }]}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && <View style={[styles.content, { borderTopColor: tokens.border }]}>{children}</View>}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 14, paddingVertical: 10 },
  accent: { width: 3, height: 30, borderRadius: 2 },
  copy: { flex: 1, minWidth: 0 },
  title: { fontSize: 12, fontWeight: '800' },
  description: { fontSize: 9, marginTop: 3 },
  summary: { maxWidth: 83, fontSize: 9, fontWeight: '700', textAlign: 'right' },
  chevron: { width: 18, fontSize: 22, fontWeight: '400', textAlign: 'center' },
  content: { borderTopWidth: StyleSheet.hairlineWidth, padding: 12, gap: 11 },
});
