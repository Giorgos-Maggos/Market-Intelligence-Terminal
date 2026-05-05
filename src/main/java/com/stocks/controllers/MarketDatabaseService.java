package com.stocks.controllers;

import org.springframework.http.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service that acts as an in-memory database for market performance data.
 * It periodically fetches data for all index constituents and pre-calculates
 * performance percentages for various timeframes (1d, 1mo, 1y, etc.).
 */
@Service
public class MarketDatabaseService {

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * In-memory storage structure:
     * Index Symbol (e.g., "SPY") -> Timeframe (e.g., "1mo") -> List of Calculated Movers
     */
    private final Map<String, Map<String, List<StockQuote>>> database = new ConcurrentHashMap<>();

    /**
     * Map of timeframe keys to their approximate number of trading days.
     * Used to calculate the price difference between today and 'n' days ago.
     */
    private final Map<String, Integer> timeframes = Map.of(
            "1d", 1, "5d", 5, "1mo", 21, "3mo", 63,
            "6mo", 126, "1y", 250
    );

    /*
    @PostConstruct
    public void init() {
        // Starts the initial data load in a separate thread to avoid blocking application startup
        new Thread(this::refreshDatabase).start();
    }

    @Scheduled(fixedRate = 900000) // Runs every 15 minutes
    public void refreshDatabase() {
        System.out.println("🔄 SCREENER: Starting light scan (1 Year range)...");
        updateForIndex("SPY");
        updateForIndex("QQQ");
        System.out.println("✅ SCREENER: In-memory database updated successfully.");
    }
    */

    /**
     * Orchestrates the data update for a specific index.
     * Splits symbols into chunks to avoid hitting URL length limits or API rate limits.
     * * @param index The index ticker (e.g., "SPY").
     */
    private void updateForIndex(String index) {
        List<String> symbols = IndexSymbols.getSymbols(index);
        Map<String, List<StockQuote>> indexDb = new ConcurrentHashMap<>();

        // Initialize the sub-maps for each timeframe
        for (String tf : timeframes.keySet()) {
            indexDb.put(tf, Collections.synchronizedList(new ArrayList<>()));
        }

        int chunkSize = 40; // Yahoo Finance Spark API handles multiple symbols in chunks
        for (int i = 0; i < symbols.size(); i += chunkSize) {
            List<String> chunk = symbols.subList(i, Math.min(i + chunkSize, symbols.size()));
            fetchAndParseSpark(chunk, indexDb);
            try {
                Thread.sleep(200); // Small delay to prevent API throttling
            } catch (Exception e) {}
        }

        database.put(index, indexDb);
        System.out.println("📊 " + index + ": Found " + indexDb.get("1d").size() + " active stocks.");
    }

    /**
     * Fetches price spark data from Yahoo Finance and calculates performance for all timeframes.
     * * @param symbols List of ticker symbols in the current chunk.
     * @param indexDb The target map to store the calculated performance.
     */
    @SuppressWarnings("unchecked")
    private void fetchAndParseSpark(List<String> symbols, Map<String, List<StockQuote>> indexDb) {
        try {
            String symbolsParam = String.join(",", symbols);
            // We use range=1y to get enough historical data for the 1-year performance calculation
            String url = "https://query1.finance.yahoo.com/v7/finance/spark?symbols=" + symbolsParam + "&range=1y&interval=1d";

            HttpHeaders headers = new HttpHeaders();
            // Spoofing User-Agent to prevent the API from blocking the request
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0");

            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
            Map<String, Object> body = response.getBody();

            if (body != null && body.containsKey("spark")) {
                List<Map<String, Object>> results = (List<Map<String, Object>>) ((Map) body.get("spark")).get("result");

                for (Map<String, Object> stockNode : results) {
                    String symbol = (String) stockNode.get("symbol");
                    List<Map<String, Object>> respArr = (List<Map<String, Object>>) stockNode.get("response");

                    if (respArr != null && !respArr.isEmpty()) {
                        Map<String, Object> indicators = (Map<String, Object>) respArr.get(0).get("indicators");
                        List<Map<String, Object>> quote = (List<Map<String, Object>>) indicators.get("quote");
                        List<Number> closes = (List<Number>) quote.get(0).get("close");

                        // Clean data: remove null prices
                        List<Double> validPrices = new ArrayList<>();
                        if (closes != null) {
                            for (Number n : closes) if (n != null) validPrices.add(n.doubleValue());
                        }

                        if (validPrices.size() > 1) {
                            double currentPrice = validPrices.get(validPrices.size() - 1);

                            // Calculate performance for each predefined timeframe
                            for (String tf : timeframes.keySet()) {
                                int offset = timeframes.get(tf);
                                int targetIdx = validPrices.size() - 1 - offset;

                                if (targetIdx >= 0) {
                                    double oldPrice = validPrices.get(targetIdx);
                                    if (oldPrice > 0) {
                                        double perf = ((currentPrice - oldPrice) / oldPrice) * 100.0;
                                        indexDb.get(tf).add(new StockQuote(symbol, perf));
                                    }
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("⚠️ API Error fetching chunk: " + e.getMessage());
        }
    }

    /**
     * API Accessor: Returns the precalculated movers for the frontend.
     * * @param index The index requested (e.g., SPY).
     * @param range The timeframe requested (e.g., 1mo).
     * @return A list of StockQuote objects containing symbols and their % change.
     */
    public List<StockQuote> getPrecalculatedMovers(String index, String range) {
        if (!database.containsKey(index)) return new ArrayList<>();
        return database.get(index).getOrDefault(range, new ArrayList<>());
    }
}