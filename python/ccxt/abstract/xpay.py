from ccxt.base.types import Entry


class ImplicitAPI:
    public_get_v1_market_price_list_page_size = publicGetV1MarketPriceListPageSize = Entry('v1/market/price-list/{page}/{size}', 'public', 'GET', {'cost': 1})
