package com.stocks.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Web Controller responsible for handling UI-related requests.
 * Unlike RestControllers that return data (JSON), this controller
 * returns HTML views managed by the Thymeleaf template engine.
 */
@Controller
public class WebController {

    /**
     * Maps the root URL ("/") to the main dashboard page.
     * * @return The name of the HTML template file (without the .html extension)
     * located in the src/main/resources/templates directory.
     */
    @GetMapping("/")
    public String showDashboard() {
        // Directs Spring Boot to locate and render 'index.html' from the templates folder
        return "index";
    }
}