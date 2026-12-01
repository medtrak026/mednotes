// theme/fonts.ts
// All 15 PulseTrak fonts, BUNDLED into the app via @expo-google-fonts/*.
//
// WHY BUNDLED (changed from remote URLs):
//   Previously each font pointed at a https://fonts.gstatic.com URL, so on a
//   cold launch (especially a fresh install on a slow network) the app had to
//   DOWNLOAD ~28 font files before the first screen could paint. That was the
//   "sometimes it takes forever to load" cold-start delay testers noticed.
//   The @expo-google-fonts packages ship the .ttf files inside the app, so the
//   fonts are already on the device at install time. They load from local disk
//   in milliseconds, with zero network, even offline. No staged/lazy loading
//   needed: local loading is fast enough to load them all at startup.
//
// The named exports (e.g. DMSans_400Regular) are the SAME family-name strings
// the rest of the app already references, so nothing downstream changes.

import { DMSans_400Regular, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Inter_400Regular, Inter_700Bold } from '@expo-google-fonts/inter';
import { Poppins_400Regular, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Nunito_400Regular, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { Outfit_400Regular, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { PlusJakartaSans_400Regular, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { Manrope_400Regular, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Rubik_400Regular, Rubik_700Bold } from '@expo-google-fonts/rubik';
import { Quicksand_400Regular, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { SpaceGrotesk_400Regular, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Sora_400Regular, Sora_700Bold } from '@expo-google-fonts/sora';
import { Urbanist_400Regular, Urbanist_700Bold } from '@expo-google-fonts/urbanist';
import { Comfortaa_400Regular, Comfortaa_700Bold } from '@expo-google-fonts/comfortaa';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';

export interface FontDef {
  id: string;
  label: string;
  family: string;
  // Map of font-family name -> bundled font module (require'd asset id).
  // Loaded by expo-font.useFonts().
  fontFiles: Record<string, number>;
  premium: boolean;
}

export const FONTS: FontDef[] = [
  {
    id: 'dm-sans',
    premium: false,
    label: 'DM Sans',
    family: 'DMSans_400Regular',
    fontFiles: { DMSans_400Regular, DMSans_700Bold },
  },
  {
    id: 'inter',
    premium: true,
    label: 'Inter',
    family: 'Inter_400Regular',
    fontFiles: { Inter_400Regular, Inter_700Bold },
  },
  {
    id: 'poppins',
    premium: true,
    label: 'Poppins',
    family: 'Poppins_400Regular',
    fontFiles: { Poppins_400Regular, Poppins_700Bold },
  },
  {
    id: 'nunito',
    premium: true,
    label: 'Nunito',
    family: 'Nunito_400Regular',
    fontFiles: { Nunito_400Regular, Nunito_700Bold },
  },
  {
    id: 'outfit',
    premium: true,
    label: 'Outfit',
    family: 'Outfit_400Regular',
    fontFiles: { Outfit_400Regular, Outfit_700Bold },
  },
  {
    id: 'plus-jakarta',
    premium: true,
    label: 'Plus Jakarta',
    family: 'PlusJakartaSans_400Regular',
    fontFiles: { PlusJakartaSans_400Regular, PlusJakartaSans_700Bold },
  },
  {
    id: 'manrope',
    premium: true,
    label: 'Manrope',
    family: 'Manrope_400Regular',
    fontFiles: { Manrope_400Regular, Manrope_700Bold },
  },
  {
    id: 'rubik',
    premium: true,
    label: 'Rubik',
    family: 'Rubik_400Regular',
    fontFiles: { Rubik_400Regular, Rubik_700Bold },
  },
  {
    id: 'quicksand',
    premium: true,
    label: 'Quicksand',
    family: 'Quicksand_400Regular',
    fontFiles: { Quicksand_400Regular, Quicksand_700Bold },
  },
  {
    id: 'space-grotesk',
    premium: true,
    label: 'Space Grotesk',
    family: 'SpaceGrotesk_400Regular',
    fontFiles: { SpaceGrotesk_400Regular, SpaceGrotesk_700Bold },
  },
  {
    id: 'sora',
    premium: true,
    label: 'Sora',
    family: 'Sora_400Regular',
    fontFiles: { Sora_400Regular, Sora_700Bold },
  },
  {
    id: 'urbanist',
    premium: true,
    label: 'Modern Sans',
    family: 'Urbanist_400Regular',
    fontFiles: { Urbanist_400Regular, Urbanist_700Bold },
  },
  {
    id: 'comfortaa',
    premium: true,
    label: 'Rounded Soft',
    family: 'Comfortaa_400Regular',
    fontFiles: { Comfortaa_400Regular, Comfortaa_700Bold },
  },
  {
    id: 'dm-serif',
    premium: true,
    label: 'Editorial Soft',
    family: 'DMSerifDisplay_400Regular',
    fontFiles: { DMSerifDisplay_400Regular },
  },
  {
    id: 'jetbrains-mono',
    premium: true,
    label: 'Code Mono',
    family: 'JetBrainsMono_400Regular',
    fontFiles: { JetBrainsMono_400Regular, JetBrainsMono_700Bold },
  },
];

export const DEFAULT_FONT_ID = 'dm-sans';

export function fontFamilyById(id: string): string {
  const f = FONTS.find((x) => x.id === id);
  return f ? f.family : FONTS[0].family;
}
