package com.stocks.controllers;

/**
 * A Java Record representing a stock's performance snapshot.
 * * Records are the ideal choice for DTOs (Data Transfer Objects) as they are
 * immutable by design. The Java compiler automatically generates the
 * constructor, accessors (getters), equals(), hashCode(), and toString() methods.
 * * @param symbol The ticker symbol of the stock (e.g., "TSLA", "AAPL").
 * @param change The calculated percentage change in price for a given timeframe.
 */
public record StockQuote(String symbol, double change) {}