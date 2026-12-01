import Exchange from './abstract/xpay.js';
import { Market, Strings, Ticker, Tickers } from './base/types.js';
/**
 * @class xpay
 * @augments Exchange
 * @description Iranian exchange, every asset is listed against IRT (bid/ask) and USDT (dollar price)
 */
export default class xpay extends Exchange {
    describe(): any;
    fetchPriceList(params?: {}): Promise<any[]>;
    fetchMarkets(params?: {}): Promise<Market[]>;
    parseMarket(market: any): Market;
    fetchTickers(symbols?: Strings, params?: {}): Promise<Tickers>;
    fetchTicker(symbol: string, params?: {}): Promise<Ticker>;
    parseTicker(ticker: any, market?: Market): Ticker;
    sign(path: any, api?: string, method?: string, params?: {}, headers?: any, body?: any): {
        url: string;
        method: string;
        body: any;
        headers: any;
    };
}
