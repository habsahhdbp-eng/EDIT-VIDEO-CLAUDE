import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fonts are bundled in public/fonts (Google Fonts, SIL Open Font License)
// so rendering works offline / behind a proxy.
const fonts: Array<[string, string]> = [
  ['Montserrat', '800'],
  ['Montserrat', '900'],
  ['Poppins', '600'],
  ['Poppins', '700'],
  ['Poppins', '800'],
];
for (const [family, weight] of fonts) {
  loadFont({family, weight, url: staticFile(`fonts/${family}-${weight}.woff2`), format: 'woff2'});
}

export const DISPLAY = 'Montserrat, sans-serif';
export const BODY = 'Poppins, sans-serif';
export const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';

export const COLORS = {
  pink: '#FF4FA3',
  pinkDeep: '#E0237E',
  gold: '#FFD84D',
  cream: '#FFF7F0',
  ink: '#1B1220',
  white: '#FFFFFF',
};
