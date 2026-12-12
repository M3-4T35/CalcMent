import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateProblem, isOperation, loadRecord, saveRecord, OPERATIONS } from '../src/game';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('generateProblem', () => {
  it('produit des additions correctes entre 0 et 50', () => {
    for (let i = 0; i < 200; i++) {
      const p = generateProblem('addition');
      expect(p.correctAnswer).toBe(p.num1 + p.num2);
      expect(p.num1).toBeGreaterThanOrEqual(0);
      expect(p.num2).toBeLessThanOrEqual(50);
    }
  });

  it('produit des soustractions au résultat positif', () => {
    for (let i = 0; i < 200; i++) {
      const p = generateProblem('soustraction');
      expect(p.num1).toBeGreaterThanOrEqual(p.num2);
      expect(p.correctAnswer).toBe(p.num1 - p.num2);
    }
  });

  it('produit des multiplications des tables de 2 à 11', () => {
    for (let i = 0; i < 200; i++) {
      const p = generateProblem('multiplication');
      expect(p.correctAnswer).toBe(p.num1 * p.num2);
      expect(p.num1).toBeGreaterThanOrEqual(2);
      expect(p.num2).toBeLessThanOrEqual(11);
    }
  });
});

describe('isOperation', () => {
  it('reconnaît les opérations valides', () => {
    OPERATIONS.forEach(({ op }) => expect(isOperation(op)).toBe(true));
    expect(isOperation('division')).toBe(false);
    expect(isOperation(undefined)).toBe(false);
  });
});

describe('records', () => {
  beforeEach(() => AsyncStorage.clear());

  it('vaut 0 quand aucun record n\'est enregistré', async () => {
    expect(await loadRecord('addition')).toBe(0);
  });

  it('enregistre un record par opération', async () => {
    await saveRecord('multiplication', 7);
    expect(await loadRecord('multiplication')).toBe(7);
    expect(await loadRecord('addition')).toBe(0);
  });
});
