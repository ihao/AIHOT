import { translator, type Translate } from "@aihot/contracts/i18n";
import { useEffect, useState } from "react";
import type { BtcUsdQuote } from "@aihot/contracts/market";
import { btcQuoteDelayed, formatBtcTime, formatBtcUsd, startBtcPolling, type BtcMarketState } from "../../lib/btc-market";

export function BtcPriceBar({ initialQuote, initialNow, t = translator("zh") }: { t?: Translate; initialQuote: BtcUsdQuote | null; initialNow: number }) {
  // Cached HTML and hydration must share a clock; the mounted poller then uses the browser clock.
  const [state, setState] = useState<BtcMarketState>(() => ({ quote: initialQuote, failed: false, now: initialNow }));
  useEffect(() => startBtcPolling(initialQuote, setState), [initialQuote]);
  const { quote } = state;
  const delayed = btcQuoteDelayed(quote, state.now, state.failed);
  return (
    <aside aria-label={t("BTC 美元行情", "BTC price in USD")} className="mb-5 mt-4 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-control border border-accent/20 bg-accent/5 px-3.5 py-3 lg:mt-0 lg:px-4">
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-[#f7931a] text-ui-heading-sm font-bold text-white">₿</span>
        <span className="text-ui-caption font-semibold text-ink-2">BTC</span>
      </span>
      <strong className="num text-ui-heading-sm font-semibold text-ink lg:text-ui-heading">{quote ? formatBtcUsd(quote.priceUsd) : t("行情暂不可用", "Quote unavailable")}</strong>
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-ui-caption-md text-ink-3 lg:ml-auto">
        <a href="https://exchange.coinbase.com/trade/BTC-USD" target="_blank" rel="noopener noreferrer" className="hover:text-accent">Coinbase</a>
        {quote && <time dateTime={quote.quotedAt} title={`${t("本站获取时间：", "Fetched at ")}${formatBtcTime(quote.fetchedAt, t)}`}>{t("行情时间：", "Quoted at ")}{formatBtcTime(quote.quotedAt, t)}</time>}
        {delayed && <span className="text-hot">{t("行情更新延迟", "Quote delayed")}</span>}
      </div>
    </aside>
  );
}
