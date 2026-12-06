//  ---------------------------------------------------------------------------

import Exchange from './base/Exchange.js';
import { Precise } from './base/Precise.js';
import { Market, Strings, Ticker, Tickers } from './base/types.js';

//  ---------------------------------------------------------------------------

/**
 * @class efex
 * @augments Exchange
 */
export default class efex extends Exchange {
    describe (): any {
        return this.deepExtend (super.describe (), {
            'id': 'efex',
            'name': 'Efex',
            'countries': [ 'IR' ],
            'rateLimit': 1000,
            'certified': false,
            'pro': false,
            'has': {
                'CORS': undefined,
                'spot': false,
                'margin': false,
                'swap': false,
                'future': false,
                'option': false,
                'fetchMarkets': true,
                'fetchTicker': true,
                'fetchTickers': true,
                'otc': true,
            },
            'options': {
                'defaultType': 'otc',
            },
            'commonCurrencies': {
                'IRR': 'IRT',
                'TRON': 'TRX',
                'XAUt': 'XAUT',
            },
            'urls': {
                'api': {
                    'public': 'https://api.efex.pro',
                },
                'www': 'https://efex.pro',
                'doc': 'https://api.efex.pro/get-irr-rate',
            },
            'api': {
                'public': {
                    'get': {
                        'get-irr-rate': 1,
                    },
                },
            },
        });
    }

    async fetchMarkets (params = {}): Promise<Market[]> {
        const response = await (this as any).publicGetGetIrrRate (params);
        const ids = Object.keys (response);
        const result = [];
        for (let i = 0; i < ids.length; i++) {
            const id = ids[i];
            const parts = id.split ('_');
            const baseId = this.safeString (parts, 0);
            const quoteId = this.safeString (parts, 1);
            if ((parts.length !== 2) || (baseId === 'IRR') || (baseId === quoteId)) {
                continue;
            }
            if ((quoteId !== 'IRR') && (quoteId !== 'USDT')) {
                continue;
            }
            result.push (this.parseMarket ({ 'id': id, 'baseId': baseId, 'quoteId': quoteId }));
        }
        return result;
    }

    parseMarket (market): Market {
        const baseId = this.safeString (market, 'baseId');
        const quoteId = this.safeString (market, 'quoteId');
        const base = this.safeCurrencyCode (baseId);
        const quote = this.safeCurrencyCode (quoteId);
        return {
            'id': this.safeString (market, 'id', baseId + '_' + quoteId),
            'symbol': base + '/' + quote,
            'base': base,
            'quote': quote,
            'settle': undefined,
            'baseId': baseId,
            'quoteId': quoteId,
            'settleId': undefined,
            'type': 'otc',
            'spot': false,
            'margin': false,
            'swap': false,
            'future': false,
            'option': false,
            'active': undefined,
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
            'info': market,
        };
    }

    async fetchTicker (symbol: string, params = {}): Promise<Ticker> {
        await this.loadMarkets ();
        const market = this.market (symbol);
        const response = await (this as any).publicGetGetIrrRate (params);
        return this.parseTicker (response, market);
    }

    async fetchTickers (symbols: Strings = undefined, params = {}): Promise<Tickers> {
        await this.loadMarkets ();
        symbols = this.marketSymbols (symbols);
        const response = await (this as any).publicGetGetIrrRate (params);
        const result = {};
        for (let i = 0; i < this.symbols.length; i++) {
            const market = this.market (this.symbols[i]);
            const ticker = this.parseTicker (response, market);
            result[ticker['symbol']] = ticker;
        }
        return this.filterByArrayTickers (result, 'symbol', symbols);
    }

    parseTicker (ticker, market: Market = undefined): Ticker {
        // Both directions are quoted in quote currency per base unit.
        // { "BTC_IRR": 135905244365, "IRR_BTC": 135990393876 }
        let bid = this.safeString (ticker, market['id']);
        let ask = this.safeString (ticker, market['quoteId'] + '_' + market['baseId']);
        if (market['quoteId'] === 'IRR') {
            bid = Precise.stringDiv (bid, '10');
            ask = Precise.stringDiv (ask, '10');
        }
        return this.safeTicker ({
            'symbol': market['symbol'],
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
            'close': ask,
            'last': ask,
            'previousClose': undefined,
            'change': undefined,
            'percentage': undefined,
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
