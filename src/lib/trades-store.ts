import { getDb, isDatabaseEnabled } from "@/lib/db";
import { readJsonFile, writeJsonFile } from "@/lib/json-store";
import type { TradeRecord } from "@/types/calculator";

const TRADES_FILE = "trades.json";
const MAX_TRADES = 50;

// Column names are aliased to match the TradeRecord fields.
const SELECT_TRADES = `
  SELECT
    id,
    created_at          AS "createdAt",
    symbol,
    account_size        AS "accountSize",
    risk_percent        AS "riskPercent",
    entry_price         AS "entryPrice",
    stop_loss_price     AS "stopLossPrice",
    take_profit_price   AS "takeProfitPrice",
    point_value_per_lot AS "pointValuePerLot",
    lot_size_units      AS "lotSizeUnits",
    stop_distance       AS "stopDistance",
    risk_amount         AS "riskAmount",
    position_size_lots  AS "positionSizeLots",
    position_size_units AS "positionSizeUnits",
    notes
  FROM trades
  ORDER BY created_at DESC
  LIMIT $1
`;

type TradeRow = Omit<TradeRecord, "createdAt" | "takeProfitPrice" | "notes"> & {
  createdAt: Date;
  takeProfitPrice: number | null;
  notes: string | null;
};

function rowToTrade(row: TradeRow): TradeRecord {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    takeProfitPrice: row.takeProfitPrice ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export async function listTrades(): Promise<TradeRecord[]> {
  if (!isDatabaseEnabled()) {
    return readJsonFile<TradeRecord[]>(TRADES_FILE, []);
  }

  const db = await getDb();
  const { rows } = await db.query<TradeRow>(SELECT_TRADES, [MAX_TRADES]);
  return rows.map(rowToTrade);
}

export async function addTrade(trade: TradeRecord): Promise<void> {
  if (!isDatabaseEnabled()) {
    const trades = await readJsonFile<TradeRecord[]>(TRADES_FILE, []);
    await writeJsonFile(TRADES_FILE, [trade, ...trades].slice(0, MAX_TRADES));
    return;
  }

  // The database keeps every trade; listTrades() returns the latest 50.
  const db = await getDb();
  await db.query(
    `INSERT INTO trades (
      id, created_at, symbol, account_size, risk_percent, entry_price, stop_loss_price,
      take_profit_price, point_value_per_lot, lot_size_units, stop_distance, risk_amount,
      position_size_lots, position_size_units, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [
      trade.id,
      trade.createdAt,
      trade.symbol,
      trade.accountSize,
      trade.riskPercent,
      trade.entryPrice,
      trade.stopLossPrice,
      trade.takeProfitPrice ?? null,
      trade.pointValuePerLot,
      trade.lotSizeUnits,
      trade.stopDistance,
      trade.riskAmount,
      trade.positionSizeLots,
      trade.positionSizeUnits,
      trade.notes ?? null,
    ],
  );
}
