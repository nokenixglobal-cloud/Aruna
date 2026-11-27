import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useTheme } from '@/theme';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

type Props = {
  icon: SymbolName;
  title: string;
  description: string;
  buttonLabel: string;
  onPress: () => void;
  buttonIcon?: SymbolName;
};

export function AssetModuleStickyAction({
  icon,
  title,
  description,
  buttonLabel,
  onPress,
  buttonIcon = { ios: 'plus', android: 'add', web: 'add' },
}: Props) {
  const { palette, tokens } = useTheme();

  return (
    <>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.primarySoft,
          }}
        >
          <SymbolView name={icon} size={15} tintColor={palette.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: tokens.foreground, fontSize: 9, fontWeight: '800' }}>
            {title}
          </Text>
          <Text numberOfLines={1} style={{ color: tokens.textSoft, fontSize: 8 }}>
            {description}
          </Text>
        </View>
      </View>
      <AppButton
        accessibilityLabel={buttonLabel}
        size="small"
        onPress={onPress}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <SymbolView name={buttonIcon} size={13} tintColor={palette.primaryForeground} />
          <Text style={{ color: palette.primaryForeground, fontSize: 9, fontWeight: '800' }}>
            {buttonLabel}
          </Text>
        </View>
      </AppButton>
    </>
  );
}
