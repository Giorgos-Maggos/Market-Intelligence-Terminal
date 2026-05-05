package com.stocks.controllers;

/**
 * Represents a significant market event to be displayed on the chart.
 */
public record MarketEvent(String date, String title, String type, String color) {}
// type: "positive", "negative", "neutral"
// date: format "YYYY-MM-DD"