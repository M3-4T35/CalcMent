import { Platform } from 'react-native';

// Palette « cahier d'écolier » : papier ligné, encre de stylo-plume, rouge de correction
export const colors = {
  desk: '#E9EEF6', // fond derrière la feuille
  paper: '#FDFDFB',
  rule: '#D3DEF0', // lignes horizontales du cahier
  margin: '#E4757B', // marge rouge
  ink: '#1F3A93', // encre bleue
  graphite: '#2B2D33',
  muted: '#6B7280',
  correct: '#2E8B57',
  wrong: '#C62F3A',
  highlight: '#FFE58A', // surligneur pour le record
};

export const fonts = {
  // Chiffres : police à empattements, chiffres tabulaires pour éviter que la mise en page saute
  // (Georgia est évitée : ses chiffres elzéviriens font ressembler le 0 à un « o »)
  numbers: Platform.select({
    ios: 'Palatino',
    android: 'serif',
    default: 'Charter, "Bitstream Charter", Cambria, "Noto Serif", "DejaVu Serif", serif',
  }),
  ui: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }),
};

export const LINE_HEIGHT = 32; // espacement des lignes du cahier
export const DESKTOP_BREAKPOINT = 768;

// Supprime le contour de focus du navigateur sur les champs (le soulignement sert d'indicateur)
export const webNoOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;
