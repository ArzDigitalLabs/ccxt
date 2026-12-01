import ccxt from './ts/ccxt.js';

const exchange = new ccxt.xpay ({
    'enableRateLimit': true,
});

function printMarkets (label, markets) {
    console.log ('');
    console.log (`${label} markets: ${markets.length}`);
    console.table (markets.slice (0, 10).map ((market) => ({
        symbol: market['symbol'],
        id: market['id'],
        type: market['type'],
        spot: market['spot'],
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
        percentage: ticker['percentage'],
    })));
}

async function main () {
    const markets = await exchange.fetchMarkets ();
    printMarkets ('spot', markets);
    const symbols = markets.map ((market) => market['symbol']);
    console.log ('USDT/USDT present (should be false):', symbols.includes ('USDT/USDT'));

    const tickers = await exchange.fetchTickers ();
    printTickers ('all', tickers);

    const irt = await exchange.fetchTickers ([ 'BTC/IRT', 'ETH/IRT', 'USDT/IRT' ]);
    printTickers ('IRT', irt);

    const usdt = await exchange.fetchTickers ([ 'BTC/USDT', 'ETH/USDT', 'TRX/USDT' ]);
    printTickers ('USDT', usdt);

    const ticker = await exchange.fetchTicker ('BTC/IRT');
    console.log ('');
    console.log ('fetchTicker BTC/IRT:', { bid: ticker['bid'], ask: ticker['ask'], last: ticker['last'] });
}

main ();
