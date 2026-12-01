import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadBaloo } from '@remotion/google-fonts/Baloo2';

// Font di-bundle oleh Remotion, jadi render tidak bergantung pada koneksi Google.
export const { fontFamily: BODY_FONT } = loadPlusJakarta('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const { fontFamily: DISPLAY_FONT } = loadSpaceGrotesk('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

// Baloo 2: tebal dan rounded untuk subtitle karaoke + headline kartun.
export const { fontFamily: ROUND_FONT } = loadBaloo('normal', {
  weights: ['400', '600', '700', '800'],
  subsets: ['latin'],
});
