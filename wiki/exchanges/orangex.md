
<a name="orangex" id="orangex"></a>

## orangex{docsify-ignore}
**Kind**: global class  
**Extends**: <code>Exchange</code>  

* [fetchMarkets](#fetchmarkets)
* [fetchTicker](#fetchticker)
* [fetchTickers](#fetchtickers)

<a name="fetchMarkets" id="fetchmarkets"></a>

### fetchMarkets{docsify-ignore}
retrieves spot markets from the public ticker endpoint

**Kind**: instance method of [<code>orangex</code>](#orangex)  
**Returns**: <code>Array&lt;object&gt;</code> - an array of market structures


| Param | Type | Required | Description |
| --- | --- | --- | --- |
| params | <code>object</code> | No | extra parameters specific to the exchange API endpoint |


```javascript
orangex.fetchMarkets ([params])
```


<a name="fetchTicker" id="fetchticker"></a>

### fetchTicker{docsify-ignore}
fetches the ticker for a single spot market

**Kind**: instance method of [<code>orangex</code>](#orangex)  
**Returns**: <code>object</code> - a ticker structure


| Param | Type | Required | Description |
| --- | --- | --- | --- |
| symbol | <code>string</code> | Yes | unified symbol of the market |
| params | <code>object</code> | No | extra parameters specific to the exchange API endpoint |


```javascript
orangex.fetchTicker (symbol[, params])
```


<a name="fetchTickers" id="fetchtickers"></a>

### fetchTickers{docsify-ignore}
fetches tickers for all spot markets or a selection of symbols

**Kind**: instance method of [<code>orangex</code>](#orangex)  
**Returns**: <code>object</code> - a dictionary of ticker structures indexed by symbol


| Param | Type | Required | Description |
| --- | --- | --- | --- |
| symbols | <code>Array&lt;string&gt;</code> | No | unified symbols of the markets to fetch tickers for |
| params | <code>object</code> | No | extra parameters specific to the exchange API endpoint |


```javascript
orangex.fetchTickers ([symbols, params])
```

