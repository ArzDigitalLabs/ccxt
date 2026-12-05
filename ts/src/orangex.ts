//  ---------------------------------------------------------------------------

import Exchange from './abstract/orangex.js';
import { ExchangeError, NullResponse } from './base/errors.js';
import type { Dict, Market, Strings, Ticker, Tickers, int } from './base/types.js';

//  ---------------------------------------------------------------------------

/**
 * @class orangex
 * @augments Exchange
 */
export default class orangex extends Exchange {
    describe (): any {
        return this.deepExtend (super.describe (), {
            'id': 'orangex',
            'name': 'OrangeX',
            'countries': [ 'LC' ], // Saint Lucia
            'rateLimit': 1000,
            'version': 'v1',
            'certified': false,
            'pro': false,
            'has': {
                'CORS': undefined,
                'spot': true,
                'margin': false,
                'swap': false,
                'future': false,
                'option': false,
                'fetchMarkets': true,
                'fetchTicker': true,
                'fetchTickers': true,
            },
            'urls': {
                'api': {
                    'public': 'https://api.orangex.com',
                },
                'www': 'https://www.orangex.com',
                'doc': 'https://api.orangex.com/api/v1/public/cmc_spot_ticker',
            },
            'api': {
                'public': {
                    'get': {
                        'cmc_spot_ticker': 1,
                    },
                },
            },
        });
    }

    /**
     * @method
     * @name orangex#fetchMarkets
     * @description retrieves spot markets from the public ticker endpoint
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object[]} an array of market structures
     */
    async fetchMarkets (params = {}): Promise<Market[]> {
        const response = await this.publicGetCmcSpotTicker (params);
        //
        //     {
        //         "jsonrpc": "2.0",
        //         "usIn": 1796467980857,
        //         "usOut": 1796467980867,
        //         "usDiff": 10,
        //         "result": {
        //             "BTC-USDT": {
        //                 "last_price": "43387.751",
        //                 "quote_volume": "2437646870.738",
        //                 "base_volume": "52331.3818",
        //                 "isFrozen": "0"
        //             }
        //         }
        //     }
        //
        const data = this.safeDict (response, 'result', {});
        const ids = Object.keys (data);
        const result = [];
        for (let i = 0; i < ids.length; i++) {
            const id = ids[i];
            const ticker = data[id];
            const parts = id.split ('-');
            const baseId = this.safeString (parts, 0);
            const quoteId = this.safeString (parts, 1);
            const base = this.safeCurrencyCode (baseId);
            const quote = this.safeCurrencyCode (quoteId);
            const isFrozen = this.safeString (ticker, 'isFrozen');
            let active = undefined;
            if (isFrozen !== undefined) {
                active = isFrozen === '0';
            }
            result.push ({
                'id': id,
                'symbol': base + '/' + quote,
                'base': base,
                'quote': quote,
                'settle': undefined,
                'baseId': baseId,
                'quoteId': quoteId,
                'settleId': undefined,
                'type': 'spot',
                'spot': true,
                'margin': false,
                'swap': false,
                'future': false,
                'option': false,
                'active': active,
                'contract': false,
                'linear': undefined,
                'inverse': undefined,
                'contractSize': undefined,
                'expiry': undefined,
                'expiryDatetime': undefined,
                'strike': undefined,
                'optionType': undefined,
                'precision': {
                    'amount': undefined,
                    'price': undefined,
                },
                'limits': {
                    'leverage': { 'min': undefined, 'max': undefined },
                    'amount': { 'min': undefined, 'max': undefined },
                    'price': { 'min': undefined, 'max': undefined },
                    'cost': { 'min': undefined, 'max': undefined },
                },
                'created': undefined,
                'info': ticker,
            });
        }
        return result;
    }

    /**
     * @method
     * @name orangex#fetchTicker
     * @description fetches the ticker for a single spot market
     * @param {string} symbol unified symbol of the market
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object} a ticker structure
     */
    async fetchTicker (symbol: string, params = {}): Promise<Ticker> {
        await this.loadMarkets ();
        const market = this.market (symbol);
        const response = await this.publicGetCmcSpotTicker (params);
        const data = this.safeDict (response, 'result', {});
        const ticker = this.safeDict (data, market['id']);
        if (ticker === undefined) {
            throw new NullResponse (this.id + ' fetchTicker() could not find a ticker for ' + symbol);
        }
        return this.parseTicker (ticker, market);
    }

    /**
     * @method
     * @name orangex#fetchTickers
     * @description fetches tickers for all spot markets or a selection of symbols
     * @param {string[]} [symbols] unified symbols of the markets to fetch tickers for
     * @param {object} [params] extra parameters specific to the exchange API endpoint
     * @returns {object} a dictionary of ticker structures indexed by symbol
     */
    async fetchTickers (symbols: Strings = undefined, params = {}): Promise<Tickers> {
        await this.loadMarkets ();
        symbols = this.marketSymbols (symbols);
        const response = await this.publicGetCmcSpotTicker (params);
        const data = this.safeDict (response, 'result', {});
        const ids = Object.keys (data);
        const result = {};
        for (let i = 0; i < ids.length; i++) {
            const id = ids[i];
            const market = this.safeMarket (id, undefined, '-');
            const ticker = this.parseTicker (data[id], market);
            result[ticker['symbol']] = ticker;
        }
        return this.filterByArrayTickers (result, 'symbol', symbols);
    }

    parseTicker (ticker: Dict, market: Market = undefined): Ticker {
        const last = this.safeString (ticker, 'last_price');
        return this.safeTicker ({
            'symbol': this.safeSymbol (undefined, market),
            'timestamp': undefined,
            'datetime': undefined,
            'high': undefined,
            'low': undefined,
            'bid': undefined,
            'bidVolume': undefined,
            'ask': undefined,
            'askVolume': undefined,
            'vwap': undefined,
            'open': undefined,
            'close': last,
            'last': last,
            'previousClose': undefined,
            'change': undefined,
            'percentage': undefined,
            'average': undefined,
            'baseVolume': this.safeString (ticker, 'base_volume'),
            'quoteVolume': this.safeString (ticker, 'quote_volume'),
            'info': ticker,
        }, market);
    }

    sign (path, api = 'public', method = 'GET', params = {}, headers = undefined, body = undefined) {
        let url = this.urls['api'][api] + '/api/' + this.version + '/' + api + '/' + this.implodeParams (path, params);
        const query = this.omit (params, this.extractParams (path));
        if (Object.keys (query).length) {
            url += '?' + this.urlencode (query);
        }
        return { 'url': url, 'method': method, 'body': body, 'headers': headers };
    }

    handleErrors (httpCode: int, reason: string, url: string, method: string, headers: Dict, body: string, response, requestHeaders, requestBody) {
        if (response === undefined) {
            return undefined;
        }
        const error = this.safeDict (response, 'error');
        if (error !== undefined) {
            throw new ExchangeError (this.id + ' ' + body);
        }
        return undefined;
    }
}
