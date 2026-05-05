package com.stocks.controllers;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class MarketEventService {

    public List<MarketEvent> getEventsForSymbol(String symbol) {
        List<MarketEvent> events = new ArrayList<>();

        // Θα δείχνουμε τα γεγονότα μόνο όταν ο χρήστης βλέπει τον S&P 500 (SPY)
        if ("SPY".equalsIgnoreCase(symbol)) {
            events.add(new MarketEvent("2024-03-20", "Fed Keeps Rates Steady", "neutral", "#f39c12"));
            events.add(new MarketEvent("2024-06-12", "CPI Inflation Lower than Expected", "positive", "#26a69a"));
            events.add(new MarketEvent("2024-08-05", "Global Sell-off (Japan Carry Trade)", "negative", "#ef5350"));
            events.add(new MarketEvent("2024-11-06", "US Election Results", "positive", "#26a69a"));
            events.add(new MarketEvent("2025-01-20", "Presidential Inauguration", "neutral", "#2962ff"));
            events.add(new MarketEvent("2025-03-12", "Nvidia Earnings Surge", "positive", "#26a69a"));
        }
        return events;
    }
}