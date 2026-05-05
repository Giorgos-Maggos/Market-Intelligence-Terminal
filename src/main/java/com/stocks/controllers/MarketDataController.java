package com.stocks.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * REST Controller responsible for handling market data requests.
 * It provides endpoints for historical chart data and pre-calculated screener results.
 */
@RestController
public class MarketDataController {

    private final RestTemplate restTemplate = new RestTemplate();

    @Autowired
    private MarketDatabaseService databaseService;

    /**
     * Fetches historical market data for a specific stock ticker.
     * Uses Spring Caching to store results and reduce external API calls.
     * Το key της cache πλέον περιλαμβάνει το range και το interval για να μην μπερδεύει τα γραφήματα!
     * * @param symbol The stock ticker symbol (e.g., "AAPL").
     * @param range The timeframe requested (e.g., "1d", "1y", "5y").
     * @param interval The data interval requested (e.g., "1m", "1d").
     * @return A JSON string containing price data from Yahoo Finance.
     */
    @Cacheable(value = "charts", key = "#symbol + '-' + #range + '-' + #interval")
    @GetMapping("/api/market-data")
    public String getMarketData(
            @RequestParam String symbol,
            @RequestParam(defaultValue = "5y") String range,
            @RequestParam(defaultValue = "1d") String interval) {

        // Δυναμικό URL που "ακούει" τις επιλογές της Javascript!
        String url = "https://query1.finance.yahoo.com/v8/finance/chart/" + symbol + "?interval=" + interval + "&range=" + range;

        try {
            HttpHeaders headers = new HttpHeaders();
            // Mimicking a browser User-Agent to ensure the request is accepted by the provider
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0");

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), String.class);
            return response.getBody();
        } catch (Exception e) {
            // Returns an empty JSON object in case of API failure to prevent frontend crashes
            return "{}";
        }
    }

    /**
     * Retrieves the top moving stocks for a specific index and timeframe.
     * @param index The index to scan (e.g., "SPY", "QQQ").
     * @param range The timeframe for performance calculation (e.g., "1d", "1mo").
     * @param threshold Minimum absolute percentage change to include a stock.
     * @return A list of the top 4 stocks with the highest absolute performance.
     */
    @GetMapping("/api/screener/top-movers")
    public List<StockQuote> getTopMovers(
            @RequestParam String index,
            @RequestParam(defaultValue = "1d") String range,
            @RequestParam(defaultValue = "0.0") double threshold) {

        // Retrieve pre-calculated data from the MarketDatabaseService
        List<StockQuote> data = databaseService.getPrecalculatedMovers(index, range);

        return data.stream()
                // Filter stocks that meet the minimum performance threshold
                .filter(stock -> Math.abs(stock.change()) >= threshold)
                // Sort by absolute change in descending order (highest volatility/movement first)
                .sorted((a, b) -> Double.compare(Math.abs(b.change()), Math.abs(a.change())))
                // Return only the top 4 results for the dashboard summary
                .limit(4)
                .collect(Collectors.toList());
    }
}