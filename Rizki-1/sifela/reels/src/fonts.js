import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';

// Font di-bundle oleh Remotion, jadi render tidak bergantung pada koneksi Google.
export const { fontFamily: BODY_FONT } = loadPlusJakarta('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const { fontFamily: DISPLAY_FONT } = loadSpaceGrotesk('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});
