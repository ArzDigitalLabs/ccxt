
//  ---------------------------------------------------------------------------

import Exchange from './abstract/xpay.js';
import { Market, Strings, Ticker, Tickers } from './base/types.js';

//  ---------------------------------------------------------------------------

/**
 * @class xpay
 * @augments Exchange
 * @description Iranian exchange, every asset is listed against IRT (bid/ask) and USDT (dollar price)
 */
export default class xpay extends Exchange {
    describe (): any {
        return this.deepExtend (super.describe (), {
            'id': 'xpay',
            'name': 'XPay',
            'countries': [ 'IR' ],
            'rateLimit': 1000,
            'version': '1',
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
                'logo': 'https://xpay.co/favicon.ico',
                'api': {
                    'public': 'https://api.xpay.co',
                },
                'www': 'https://xpay.co',
                'doc': [
                    'https://api.xpay.co/v1/market/price-list/1/999',
                ],
            },
            'api': {
                'public': {
                    'get': {
                        'v1/market/price-list/{page}/{size}': 1,
                    },
                },
            },
        });
    }

    async fetchPriceList (params = {}) {
        const request = {
            'page': 1,
            'size': 999,
        };
        const response = await this.publicGetV1MarketPriceListPageSize (this.extend (request, params));
        //
        //     {
        //         "value": [
        //             {
        //                 "id": "cc5a6292-ad48-4514-515f-08db08afb707",
        //                 "name": "تتر",
        //                 "symbol": "USDT",
        //                 "weeklyPriceLog": [ 291000, 296500, 299500, 297500, 301000, 305000, 301000, 300000 ],
        //                 "sellPrice": 300000,
        //                 "buyPrice": 298000,
        //                 "changeOf24HourAmount": -1000,
        //                 "changeOf24HourPercent": -0.33,
        //                 "inDollarPrice": 1,
        //                 "categories": [ ]
        //             },
        //         ],
        //         "isSuccess": true,
        //         "status": "Successful",
        //         "message": "",
        //         "errors": null
        //     }
        //
        return this.safeList (response, 'value', []);
    }

    async fetchMarkets (params = {}): Promise<Market[]> {
        /**
         * @method
         * @name xpay#fetchMarkets
         * @description retrieves data on all markets for xpay
         * @see https://api.xpay.co/v1/market/price-list/1/999
         * @param {object} [params] extra parameters specific to the exchange API endpoint
         * @returns {object[]} an array of objects representing market data
         */
        const items = await this.fetchPriceList (params);
        const result = [];
        const quotes = [ 'IRT', 'USDT' ];
        for (let i = 0; i < items.length; i++) {
            const base = this.safeString (items[i], 'symbol');
            if (base === undefined) {
                continue;
            }
            for (let j = 0; j < quotes.length; j++) {
                const quote = quotes[j];
                if (base === quote) {
                    continue;
                }
                result.push (this.parseMarket ({
                    'base': base,
                    'quote': quote,
                    'info': items[i],
                }));
            }
        }
        return result;
    }

    parseMarket (market): Market {
        const baseId = this.safeString (market, 'base');
        const quoteId = this.safeString (market, 'quote');
        const base = this.safeCurrencyCode (baseId);
        const quote = this.safeCurrencyCode (quoteId);
        return {
            'id': baseId + quoteId,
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
            'active': true,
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
            'info': this.safeDict (market, 'info', market),
        };
    }

    async fetchTickers (symbols: Strings = undefined, params = {}): Promise<Tickers> {
        /**
         * @method
         * @name xpay#fetchTickers
         * @description fetches price tickers for multiple markets, statistical information calculated over the past 24 hours for each market
         * @see https://api.xpay.co/v1/market/price-list/1/999
         * @param {string[]|undefined} symbols unified symbols of the markets to fetch the ticker for, all market tickers are returned if not assigned
         * @param {object} [params] extra parameters specific to the exchange API endpoint
         * @returns {object} a dictionary of [ticker structures]{@link https://docs.ccxt.com/#/?id=ticker-structure}
         */
        await this.loadMarkets ();
        if (symbols !== undefined) {
            symbols = this.marketSymbols (symbols);
        }
        const items = await this.fetchPriceList (params);
        const result = {};
        const quotes = [ 'IRT', 'USDT' ];
        for (let i = 0; i < items.length; i++) {
            const baseId = this.safeString (items[i], 'symbol');
            if (baseId === undefined) {
                continue;
            }
            for (let j = 0; j < quotes.length; j++) {
                const quoteId = quotes[j];
                if (baseId === quoteId) {
                    continue;
                }
                const market = this.safeMarket (baseId + quoteId);
                const ticker = this.parseTicker (items[i], market);
                result[ticker['symbol']] = ticker;
            }
        }
        return this.filterByArrayTickers (result, 'symbol', symbols);
    }

    async fetchTicker (symbol: string, params = {}): Promise<Ticker> {
        /**
         * @method
         * @name xpay#fetchTicker
         * @description fetches a price ticker, a statistical calculation with the information calculated over the past 24 hours for a specific market
         * @see https://api.xpay.co/v1/market/price-list/1/999
         * @param {string} symbol unified symbol of the market to fetch the ticker for
         * @param {object} [params] extra parameters specific to the exchange API endpoint
         * @returns {object} a [ticker structure]{@link https://docs.ccxt.com/#/?id=ticker-structure}
         */
        const tickers = await this.fetchTickers ([ symbol ], params);
        return tickers[symbol];
    }

    parseTicker (ticker, market: Market = undefined): Ticker {
        //
        //     {
        //         "id": "39cb59f0-941c-ed11-b851-9d6f4adb3d5c",
        //         "name": "ترون",
        //         "symbol": "TRX",
        //         "weeklyPriceLog": [ 0.2932, 0.2984, 0.2996, 0.3009, 0.304, 0.3041, 0.2915 ],
        //         "sellPrice": 88324.5,
        //         "buyPrice": 86284,
        //         "changeOf24HourAmount": -0.0126,
        //         "changeOf24HourPercent": -4.14,
        //         "inDollarPrice": 0.2915,
        //         "categories": [ ]
        //     }
        //
        // sellPrice/buyPrice are IRT prices from the exchange's side:
        // the exchange sells to users at sellPrice (ask) and buys from users at buyPrice (bid)
        //
        const quote = this.safeString (market, 'quote');
        let last = undefined;
        let bid = undefined;
        let ask = undefined;
        if (quote === 'IRT') {
            bid = this.safeString (ticker, 'buyPrice');
            ask = this.safeString (ticker, 'sellPrice');
            last = ask;
        } else {
            last = this.safeString (ticker, 'inDollarPrice');
        }
        return this.safeTicker ({
            'symbol': this.safeString (market, 'symbol'),
            'timestamp': undefined,
            'datetime': undefined,
            'high': undefined,
            'low': undefined,
            'bid': bid,
            'bidVolume': undefined,
            'ask': ask,
            'askVolume': undefined,
            'vwap': undefined,
            'open': undefined,
            'close': last,
            'last': last,
            'previousClose': undefined,
            'change': undefined,
            'percentage': this.safeString (ticker, 'changeOf24HourPercent'),
            'average': undefined,
            'baseVolume': undefined,
            'quoteVolume': undefined,
            'info': ticker,
        }, market);
    }

    sign (path, api = 'public', method = 'GET', params = {}, headers = undefined, body = undefined) {
        let url = this.urls['api'][api] + '/' + this.implodeParams (path, params);
        const query = this.omit (params, this.extractParams (path));
        if (Object.keys (query).length) {
            url += '?' + this.urlencode (query);
        }
        headers = { 'Accept': 'application/json' };
        return { 'url': url, 'method': method, 'body': body, 'headers': headers };
    }
}
