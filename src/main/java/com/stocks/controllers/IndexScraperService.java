package com.stocks.controllers;

import jakarta.annotation.PostConstruct;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Service responsible for automated web scraping of stock index constituents.
 * It fetches real-time data from Wikipedia to keep the S&P 500 and Nasdaq 100 lists updated.
 */
@Service
public class IndexScraperService {

    // In-memory storage for index constituents
    private List<IndexCompany> sp500List = new ArrayList<>();
    private List<IndexCompany> nasdaq100List = new ArrayList<>();

    /**
     * Executes immediately after the Spring application context is initialized.
     * Ensures that the dashboard has data as soon as the server starts.
     */
    @PostConstruct
    public void init() {
        scrapeIndices();
    }

    /**
     * Scheduled task to refresh the index data.
     * Configured to run at 00:00 on the 1st day of every month to capture index rebalancing.
     * Cron format: Second, Minute, Hour, Day of Month, Month, Day of Week.
     */
    @Scheduled(cron = "0 0 0 1 * ?")
    public void scheduledScrape() {
        scrapeIndices();
    }

    /**
     * Wrapper method to trigger scraping for all supported indices.
     */
    private void scrapeIndices() {
        System.out.println("🚀 Fetching index data (S&P 500 & Nasdaq 100) from Wikipedia...");
        scrapeSP500();
        scrapeNasdaq();
        System.out.println("✅ Data retrieval complete! SP500: " + sp500List.size() + " stocks, Nasdaq: " + nasdaq100List.size() + " stocks.");
    }

    /**
     * Scrapes the S&P 500 constituents table from Wikipedia.
     */
    private void scrapeSP500() {
        try {
            List<IndexCompany> temp = new ArrayList<>();
            Document doc = Jsoup.connect("https://en.wikipedia.org/wiki/List_of_S%26P_500_companies").get();
            Element table = doc.getElementById("constituents");
            Elements rows = table.select("tr");

            // Start from index 1 to skip the table header row
            for (int i = 1; i < rows.size(); i++) {
                Elements cols = rows.get(i).select("td");
                if (cols.size() > 1) {
                    // Column 0: Ticker Symbol, Column 1: Company Name
                    // We replace "." with "-" to match Yahoo Finance ticker format (e.g., BRK.B becomes BRK-B)
                    String symbol = cols.get(0).text().trim().replace(".", "-");
                    String name = cols.get(1).text().trim();
                    temp.add(new IndexCompany(symbol, name));
                }
            }
            sp500List = temp;
        } catch (Exception e) {
            System.err.println("❌ Error scraping S&P 500: " + e.getMessage());
        }
    }

    /**
     * Scrapes the Nasdaq-100 constituents table from Wikipedia.
     * Includes "smart logic" to correctly identify tickers vs company names.
     */
    private void scrapeNasdaq() {
        try {
            List<IndexCompany> temp = new ArrayList<>();
            Document doc = Jsoup.connect("https://en.wikipedia.org/wiki/Nasdaq-100").get();
            Element table = doc.getElementById("constituents");
            Elements rows = table.select("tr");

            for (int i = 1; i < rows.size(); i++) {
                Elements cols = rows.get(i).select("td");
                if (cols.size() > 1) {
                    String col0 = cols.get(0).text().trim();
                    String col1 = cols.get(1).text().trim();

                    String symbol, name;

                    /**
                     * SMART CHECK: Wikipedia table columns can sometimes change order.
                     * We assume the Ticker (Symbol) is usually short (<= 6 chars),
                     * uppercase, and contains no spaces.
                     */
                    if (col0.length() <= 6 && col0.toUpperCase().equals(col0) && !col0.contains(" ")) {
                        symbol = col0.replace(".", "-");
                        name = col1;
                    } else {
                        symbol = col1.replace(".", "-");
                        name = col0;
                    }

                    temp.add(new IndexCompany(symbol, name));
                }
            }
            nasdaq100List = temp;
        } catch (Exception e) {
            System.err.println("❌ Error scraping Nasdaq: " + e.getMessage());
        }
    }

    // --- Data Accessors (Getters) ---

    /**
     * @return The current list of S&P 500 companies stored in memory.
     */
    public List<IndexCompany> getSp500List() {
        return sp500List;
    }

    /**
     * @return The current list of Nasdaq 100 companies stored in memory.
     */
    public List<IndexCompany> getNasdaq100List() {
        return nasdaq100List;
    }
}