import { useT } from "../../lib/i18n";
import type { BtcIngestionQuote } from "@aihot/contracts/market";
import { formatBtcTime, formatBtcUsd } from "../../lib/btc-market";

export function BtcIngestionPrice({ quote, detail = false }: { quote?: BtcIngestionQuote | null; detail?: boolean }) {
  const t = useT();
  return (
    <div className={`text-ui-caption leading-relaxed text-ink-4 ${detail ? "mt-6 rounded-control border border-line-soft px-4 py-3" : "mt-3 border-t border-line-soft pt-2"}`}>
      <p>{t("入库时 BTC：", "BTC at ingestion: ")}<span className="num text-ink-3">{quote ? formatBtcUsd(quote.priceUsd) : t("暂缺", "Unavailable")}</span></p>
      {quote && (detail ? (
        <p className="mt-1">{t("入库时间：", "Ingested at ")}<time dateTime={quote.ingestedAt}>{formatBtcTime(quote.ingestedAt, t)}</time><br />
          {t("行情时间：", "Quoted at ")}<time dateTime={quote.quotedAt}>{formatBtcTime(quote.quotedAt, t)}</time> · {t("来源：", "Source: ")}{quote.source}</p>
      ) : <p className="mt-0.5" title={`${t("入库时间：", "Ingested at ")}${formatBtcTime(quote.ingestedAt, t)}${t("；行情时间：", ", quoted at ")}${formatBtcTime(quote.quotedAt, t)}`}>{t("行情时间：", "Quoted at ")}{formatBtcTime(quote.quotedAt, t)} · {quote.source}</p>)}
    </div>
  );
}
