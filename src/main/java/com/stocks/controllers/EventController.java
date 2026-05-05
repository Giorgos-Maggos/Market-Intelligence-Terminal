package com.stocks.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private MarketEventService eventService;

    @GetMapping
    public List<MarketEvent> getEvents(@RequestParam String symbol) {
        return eventService.getEventsForSymbol(symbol);
    }
}