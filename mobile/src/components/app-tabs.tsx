import { NativeTabs } from 'expo-router/native-tabs';
import { appTheme } from '@/constants/app-themes';


export default function AppTabs() {

  return (
    <NativeTabs
      backgroundColor={appTheme.colors.surface}
      indicatorColor={appTheme.colors.input}
      tintColor={appTheme.colors.accent}
      iconColor={{
        default: appTheme.colors.textMuted,
        selected: appTheme.colors.accent,
      }}
      labelStyle={{
        default: {
          fontFamily: appTheme.fontFamily,
          color: appTheme.colors.textMuted,
        },
        selected: {
          fontFamily: appTheme.fontFamily,
          color: appTheme.colors.accent,
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

    </NativeTabs>
  );
}
