package com.stocks.controllers;

import org.springframework.web.client.RestTemplate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Utility class for fetching and caching market index ticker symbols from remote CSV sources.
 * It serves as a data provider for S&P 500 and Nasdaq 100 constituents.
 */
public class IndexSymbols {

    private static final RestTemplate restTemplate = new RestTemplate();

    // Static cache in RAM to prevent redundant network requests during the application lifecycle
    private static List<String> cachedSP500 = null;
    private static List<String> cachedNasdaq = null;

    // Remote CSV data sources (GitHub datasets)
    private static final String SP500_URL = "https://raw.githubusercontent.com/datasets/s-and-p-500-companies/master/data/constituents.csv";
    private static final String NASDAQ100_URL = "https://raw.githubusercontent.com/datasets/nasdaq-100/master/data/nasdaq-100-index.csv";

    /**
     * Safety fallback list of major tech stocks to ensure the UI remains functional
     * even if external network requests fail.
     */
    private static final List<String> FALLBACK_LIST = Arrays.asList("AAPL", "MSFT", "NVDA", "AMZN", "META", "GOOGL", "TSLA", "AVGO", "COST", "NFLX");

    /**
     * Retrieves the list of symbols for a given index.
     * Synchronized to ensure thread safety during initial cache population.
     * * @param index The index identifier (e.g., "SPY" or "QQQ").
     * @return A list of ticker symbols.
     */
    public static synchronized List<String> getSymbols(String index) {
        if ("QQQ".equalsIgnoreCase(index)) {
            if (cachedNasdaq == null) cachedNasdaq = fetchNasdaq100();
            return cachedNasdaq;
        } else {
            if (cachedSP500 == null) cachedSP500 = fetchSP500();
            return cachedSP500;
        }
    }

    /**
     * Fetches S&P 500 constituents from the remote CSV file.
     * Parses the CSV and formats tickers for Yahoo Finance compatibility.
     * * @return List of S&P 500 tickers.
     */
    private static List<String> fetchSP500() {
        try {
            String data = restTemplate.getForObject(SP500_URL, String.class);
            return Arrays.stream(data.split("\n"))
                    .skip(1) // Skip the CSV header row
                    .map(line -> line.split(",")[0].trim().replace(".", "-")) // Replace dots with hyphens (e.g., BRK.B -> BRK-B)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("CRITICAL: Failed to fetch S&P 500 data. Using fallback list.");
            return FALLBACK_LIST;
        }
    }

    /**
     * Fetches Nasdaq 100 constituents from the remote CSV file.
     * * @return List of Nasdaq 100 tickers.
     */
    private static List<String> fetchNasdaq100() {
        try {
            String data = restTemplate.getForObject(NASDAQ100_URL, String.class);
            return Arrays.stream(data.split("\n"))
                    .skip(1) // Skip the CSV header row
                    .map(line -> line.split(",")[0].trim())
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("CRITICAL: Failed to fetch Nasdaq 100 data. Using fallback list.");
            return FALLBACK_LIST;
        }
    }
}