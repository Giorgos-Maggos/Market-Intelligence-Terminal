package com.stocks.controllers;

/**
 * Data Transfer Object (DTO) representing a company constituent of a market index (e.g., S&P 500 or Nasdaq 100).
 * This class is used to store and transfer basic stock information between the backend scraper and the frontend dashboard.
 */
public class IndexCompany {

    // The stock ticker symbol (e.g., "AAPL", "MSFT")
    private String sym;

    // The full legal name of the company (e.g., "Apple Inc.")
    private String name;

    /**
     * Constructor to initialize a company with its symbol and name.
     * * @param sym  The ticker symbol of the company.
     * @param name The full name of the company.
     */
    public IndexCompany(String sym, String name) {
        this.sym = sym;
        this.name = name;
    }

    // --- Getters and Setters ---

    /**
     * @return The ticker symbol of the company.
     */
    public String getSym() {
        return sym;
    }

    /**
     * @param sym The ticker symbol to set.
     */
    public void setSym(String sym) {
        this.sym = sym;
    }

    /**
     * @return The full name of the company.
     */
    public String getName() {
        return name;
    }

    /**
     * @param name The company name to set.
     */
    public void setName(String name) {
        this.name = name;
    }
}