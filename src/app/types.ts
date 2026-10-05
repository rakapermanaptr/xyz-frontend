import type { TradingLogic } from '../logic/TradingLogic';

/** Everything the views render: derived values, row models and bound handlers. */
export type Vals = ReturnType<TradingLogic['renderVals']>;

export interface ViewProps {
  v: Vals;
}
