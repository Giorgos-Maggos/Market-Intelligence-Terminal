package com.stocks.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST Controller that provides API endpoints for market index constituents.
 * This class acts as a bridge between the Scraping Service and the Frontend Dashboard.
 */
@RestController
@RequestMapping("/api/indices") // Base URL path for all endpoints in this controller
public class IndexController {

    /**
     * Dependency injection of the Scraper Service which holds the actual data in memory.
     */
    @Autowired
    private IndexScraperService scraperService;

    /**
     * Endpoint to fetch the complete list of S&P 500 companies.
     * Accessible via: GET http://localhost:8080/api/indices/sp500
     * * @return A list of IndexCompany objects representing S&P 500 constituents.
     */
    @GetMapping("/sp500")
    public List<IndexCompany> getSp500() {
        // Returns the list of companies retrieved from the Wikipedia S&P 500 table
        return scraperService.getSp500List();
    }

    /**
     * Endpoint to fetch the complete list of Nasdaq 100 companies.
     * Accessible via: GET http://localhost:8080/api/indices/nasdaq
     * * @return A list of IndexCompany objects representing Nasdaq 100 constituents.
     */
    @GetMapping("/nasdaq")
    public List<IndexCompany> getNasdaq() {
        // Returns the list of companies retrieved from the Wikipedia Nasdaq-100 table
        return scraperService.getNasdaq100List();
    }
}