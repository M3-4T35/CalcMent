import AsyncStorage from '@react-native-async-storage/async-storage';

export type Operation = 'addition' | 'soustraction' | 'multiplication';

export interface Problem {
  operation: Operation;
  num1: number;
  num2: number;
  correctAnswer: number;
}

export const OPERATIONS: { op: Operation; symbol: string; label: string; hint: string }[] = [
  { op: 'addition', symbol: '+', label: 'Addition', hint: 'Nombres de 0 à 50' },
  { op: 'soustraction', symbol: '−', label: 'Soustraction', hint: 'Résultat toujours positif' },
  { op: 'multiplication', symbol: '×', label: 'Multiplication', hint: 'Tables de 2 à 11' },
];

export const symbolFor = (op: Operation) => OPERATIONS.find((o) => o.op === op)!.symbol;

export const isOperation = (value: unknown): value is Operation =>
  OPERATIONS.some((o) => o.op === value);

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Génère un problème cohérent selon l'opération
export const generateProblem = (op: Operation): Problem => {
  switch (op) {
    case 'soustraction': {
      // Le plus grand nombre est affiché en premier pour garantir un résultat positif
      const a = randInt(16, 50);
      const b = randInt(16, 50);
      const [num1, num2] = a >= b ? [a, b] : [b, a];
      return { operation: op, num1, num2, correctAnswer: num1 - num2 };
    }
    case 'multiplication': {
      const num1 = randInt(2, 11);
      const num2 = randInt(2, 11);
      return { operation: op, num1, num2, correctAnswer: num1 * num2 };
    }
    case 'addition':
    default: {
      const num1 = randInt(0, 50);
      const num2 = randInt(0, 50);
      return { operation: 'addition', num1, num2, correctAnswer: num1 + num2 };
    }
  }
};

// Stockage des records (un par opération). AsyncStorage utilise localStorage sur le web.
const recordKey = (op: Operation) => `@CalcMent:HighScore:${op}`;

export const loadRecord = async (op: Operation): Promise<number> => {
  try {
    const stored = await AsyncStorage.getItem(recordKey(op));
    const value = stored === null ? 0 : parseInt(stored, 10);
    return Number.isNaN(value) ? 0 : value;
  } catch {
    return 0;
  }
};

export const saveRecord = async (op: Operation, score: number) => {
  try {
    await AsyncStorage.setItem(recordKey(op), String(score));
  } catch (e) {
    console.error('Impossible de sauvegarder le record :', e);
  }
};
