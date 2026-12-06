//  ---------------------------------------------------------------------------

import assert from 'assert';
import efex from '../efex.js';

//  ---------------------------------------------------------------------------

const exchange: any = new efex ();
assert.strictEqual (typeof exchange.publicGetGetIrrRate, 'function');
const response = {
    'BTC_IRR': 135905244365,
    'IRR_BTC': 135990393876,
    'ETH_IRR': 4235422502,
    'IRR_ETH': 4272052300,
    'USDT_IRR': 3019672,
    'SHIB_IRR': 9.3918,
    'IRR_SHIB': 9.4035,
    'TRON_IRR': 783734,
    'IRR_TRON': 784507,
    'XAUt_IRR': 11248823138,
    'IRR_XAUt': 11437203678,
    'PSV_USDT': 0.997,
    'USDT_PSV': 1.04,
};
let requestParams = undefined;
exchange.publicGetGetIrrRate = async (params) => {
    requestParams = params;
    return response;
};
const markets = await exchange.fetchMarkets ();
assert.deepStrictEqual (markets.map ((market) => market['symbol']), [
    'BTC/IRT', 'ETH/IRT', 'USDT/IRT', 'SHIB/IRT', 'TRX/IRT', 'XAUT/IRT', 'PSV/USDT',
]);
assert.ok (markets.every ((market) => (market['type'] === 'otc') && !market['spot']));
const ticker = await exchange.fetchTicker ('BTC/IRT', { 'foo': 'bar' });
assert.strictEqual (ticker['bid'], 13590524436.5);
assert.strictEqual (ticker['ask'], 13599039387.6);
assert.strictEqual (ticker['last'], ticker['ask']);
assert.strictEqual (ticker['close'], ticker['ask']);
assert.strictEqual (ticker['timestamp'], undefined);
assert.deepStrictEqual (requestParams, { 'foo': 'bar' });
const tickers = await exchange.fetchTickers ();
assert.strictEqual (Object.keys (tickers).length, 7);
assert.strictEqual (tickers['SHIB/IRT']['bid'], 0.93918);
assert.strictEqual (tickers['SHIB/IRT']['ask'], 0.94035);
assert.strictEqual (tickers['USDT/IRT']['ask'], undefined);
assert.strictEqual (tickers['PSV/USDT']['bid'], 0.997);
assert.strictEqual (tickers['PSV/USDT']['ask'], 1.04);
const filtered = await exchange.fetchTickers ([ 'ETH/IRT' ]);
assert.deepStrictEqual (Object.keys (filtered), [ 'ETH/IRT' ]);
const byId = await exchange.fetchTicker ('BTC_IRR');
assert.strictEqual (byId['symbol'], 'BTC/IRT');
const signed = exchange.sign ('get-irr-rate', 'public', 'GET', { 'foo': 'bar baz' });
assert.strictEqual (signed['url'], 'https://api.efex.pro/get-irr-rate?foo=bar%20baz');
assert.strictEqual (signed['headers']['Accept'], 'application/json');
