import { today, addDays, daysUntil } from './date';

export type Timeframe = 'today' | 'thisWeek' | 'untilPayday';
export type BufferMode = 'aggressive' | 'balanced' | 'relaxed';

export interface SafeToSpendResult {
  amount: number;
  timeframe: Timeframe;
  breakdown: Array<{ label: string; value: number }>;
}

export const DEFAULT_BUDGETS: Record<string, number> = {
  Food: 150,
  Fun: 100,
  Transport: 50,
  Shopping: 100,
  Other: 50,
};

export function calculateSafeToSpend({
  weeklyIncome,
  spendThisWeek,
  billsInHorizon,
  bufferMode = 'balanced',
  timeframe = 'untilPayday',
}: {
  weeklyIncome: number;
  spendThisWeek: number;
  billsInHorizon: number;
  bufferMode?: BufferMode;
  timeframe?: Timeframe;
}): SafeToSpendResult {

  // The Formula
  // Safe = Income - (Spends so far) - (Bills due soon)
  // Demo mode: No buffer
  const bufferAmount = 0;

  const rawSafe = weeklyIncome - spendThisWeek - billsInHorizon;
  const safeToSpend = Math.max(0, rawSafe);

  return {
    amount: parseFloat(safeToSpend.toFixed(2)),
    timeframe,
    breakdown: [
      { label: `Income (this week)`, value: weeklyIncome },
      { label: `Spent so far`, value: -spendThisWeek },
      { label: `Bills due soon`, value: -billsInHorizon },
      { label: `Safe to Spend`, value: safeToSpend },
    ],
  };
}
