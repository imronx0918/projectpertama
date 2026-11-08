import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Profile } from '@/config/couple';
import { palette, shadows } from '@/theme/tokens';

interface Props {
  profile: Profile;
  size?: number;
  /** Tebal cincin gradasi */
  ring?: number;
  online?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Avatar bulat dengan cincin gradasi + celah putih tipis (efek "bingkai foto"). */
export function GradientAvatar({ profile, size = 48, ring = 3, online, style }: Props) {
  const gap = Math.max(2, Math.round(size / 28));
  const inner = size - ring * 2 - gap * 2;

  return (
    <View style={[{ width: size, height: size }, shadows.glow(profile.gradient[1], 0.35), { borderRadius: size / 2 }, style]}>
      <LinearGradient
        colors={profile.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ width: size, height: size, borderRadius: size / 2, padding: ring }}
      >
        <View style={{ flex: 1, borderRadius: size / 2, backgroundColor: palette.white, padding: gap }}>
          {profile.avatar ? (
            <Image
              source={profile.avatar}
              style={{ width: inner, height: inner, borderRadius: inner / 2 }}
              contentFit="cover"
              transition={250}
            />
          ) : (
            <View
              className="items-center justify-center"
              style={{ width: inner, height: inner, borderRadius: inner / 2, backgroundColor: profile.bubble }}
            >
              <Text className="font-nunito-black" style={{ fontSize: inner * 0.4, color: profile.bubbleText }}>
                {profile.initials}
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>

      {online !== undefined && (
        <View
          className="absolute rounded-full border-2 border-white"
          style={{
            width: size * 0.26,
            height: size * 0.26,
            right: size * 0.02,
            bottom: size * 0.02,
            backgroundColor: online ? palette.mintDeep : palette.inkFaint,
          }}
        />
      )}
    </View>
  );
}
