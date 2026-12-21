import orangex from './ts/src/orangex.js';
import exino from './ts/src/exino.js';

const options = {
    'enableRateLimit': true,
    'timeout': 30000,
};

function printMarkets (label, markets) {
    console.log ('');
    console.log (`${label} markets: ${markets.length}`);
    console.table (markets.slice (0, 10).map ((market) => ({
        symbol: market['symbol'],
        id: market['id'],
        type: market['type'],
        spot: market['spot'],
        active: market['active'],
    })));
}

function printTickers (label, tickers) {
    const values = Object.values (tickers);
    console.log ('');
    console.log (`${label} tickers: ${values.length}`);
    console.table (values.slice (0, 10).map ((ticker) => ({
        symbol: ticker['symbol'],
        bid: ticker['bid'],
        ask: ticker['ask'],
        last: ticker['last'],
        baseVolume: ticker['baseVolume'],
        quoteVolume: ticker['quoteVolume'],
    })));
}

async function testExchange (exchange: orangex | exino) {
    const label = exchange.name;
    const markets = await exchange.fetchMarkets ();
    printMarkets (label, markets);
    exchange.setMarkets (markets);

    const tickers = await exchange.fetchTickers ();
    printTickers (label + ' all', tickers);

    const filtered = await exchange.fetchTickers ([ 'BTC/USDT', 'ETH/USDT' ]);
    printTickers (label + ' filtered', filtered);

    const ticker = await exchange.fetchTicker ('BTC/USDT');
    console.log ('');
    console.log (label + ' fetchTicker BTC/USDT:', ticker);
}

for (const exchange of [ new exino (options), new orangex (options) ]) {
    try {
        await testExchange (exchange);
    } catch (error) {
        console.error (exchange.name + ' test failed:', error);
        process.exitCode = 1;
    } finally {
        await exchange.close ();
    }
}
