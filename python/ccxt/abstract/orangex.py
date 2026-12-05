from ccxt.base.types import Entry


class ImplicitAPI:
    public_get_cmc_spot_ticker = publicGetCmcSpotTicker = Entry('cmc_spot_ticker', 'public', 'GET', {'cost': 1})
