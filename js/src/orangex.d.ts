import Exchange from './abstract/orangex.js';
import type { Dict, Market, Strings, Ticker, Tickers, int } from './base/types.js';
/**
 * @class orangex
 * @augments Exchange
 */
export default class orangex extends Exchange {
    describe(): any;
    /**
     * @method
     * @name orangex#fetchMarkets
     * @description retrieves spot markets from the public ticker endpoint
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object[]} an array of market structures
     */
    fetchMarkets(params?: {}): Promise<Market[]>;
    /**
     * @method
     * @name orangex#fetchTicker
     * @description fetches the ticker for a single spot market
     * @param {string} symbol unified symbol of the market
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object} a ticker structure
     */
    fetchTicker(symbol: string, params?: {}): Promise<Ticker>;
    /**
     * @method
     * @name orangex#fetchTickers
     * @description fetches tickers for all spot markets or a selection of symbols
     * @param {string[]} [symbols] unified symbols of the markets to fetch tickers for
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object} a dictionary of ticker structures indexed by symbol
     */
    fetchTickers(symbols?: Strings, params?: {}): Promise<Tickers>;
    parseTicker(ticker: Dict, market?: Market): Ticker;
    sign(path: any, api?: string, method?: string, params?: {}, headers?: any, body?: any): {
        url: string;
        method: string;
        body: any;
        headers: any;
    };
    handleErrors(httpCode: int, reason: string, url: string, method: string, headers: Dict, body: string, response: any, requestHeaders: any, requestBody: any): any;
}
