import orangex from './ts/src/orangex.js';

const exchange = new orangex ({
    'enableRateLimit': true,
    'timeout': 30000,
});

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

async function main () {
    const markets = await exchange.fetchMarkets ();
    printMarkets ('spot', markets);
    exchange.setMarkets (markets);

    const tickers = await exchange.fetchTickers ();
    printTickers ('all', tickers);

    const filtered = await exchange.fetchTickers ([ 'BTC/USDT', 'ETH/USDT' ]);
    printTickers ('filtered', filtered);

    const ticker = await exchange.fetchTicker ('BTC/USDT');
    console.log ('');
    console.log ('fetchTicker BTC/USDT:', ticker);
}

main ().catch ((error) => {
    console.error ('OrangeX test failed:', error);
    process.exitCode = 1;
}).finally (async () => {
    await exchange.close ();
});
