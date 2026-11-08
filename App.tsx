import './global.css';
import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useFonts } from 'expo-font';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';

import ChatScreen from '@/screens/ChatScreen';
import CallScreen from '@/screens/CallScreen';
import LoginScreen from '@/screens/LoginScreen';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { useCallStore } from '@/store/useCallStore';
import { palette } from '@/theme/tokens';

export default function App() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    DancingScript_700Bold,
  });
  const me = useAppBootstrap();
  const callActive = useCallStore((s) => s.status !== 'idle');

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: palette.cream }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.cream }}>
      <SafeAreaProvider>
        {/* KeyboardProvider: animasi keyboard frame-synced (dipakai KeyboardAvoidingView di ChatScreen) */}
        <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
          <StatusBar style="dark" />
          {me ? <ChatScreen /> : <LoginScreen />}
          {/* Call overlay di atas chat → setelah telepon ditutup, chat tetap di posisi terakhir */}
          {me && callActive && <CallScreen />}
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
