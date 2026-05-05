package com.stocks;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * The main entry point of the Spring Boot application.
 * This class configures core features like Caching and Task Scheduling.
 */
@SpringBootApplication
@EnableCaching        // Enables Spring's annotation-driven cache management
@EnableScheduling     // Enables the execution of scheduled tasks (Cron Jobs)
public class StocksApplication {

	/**
	 * The main method that launches the application.
	 */
	public static void main(String[] args) {
		SpringApplication.run(StocksApplication.class, args);
	}

	/**
	 * Configures a basic Cache Manager to store API responses in memory.
	 * This improves performance by reducing redundant calls to Yahoo Finance.
	 * * @return CacheManager configured with specific cache names ("charts", "quotes").
	 */
	@Bean
	public CacheManager cacheManager() {
		// ConcurrentMapCacheManager is a simple, in-memory cache implementation
		return new ConcurrentMapCacheManager("charts", "quotes");
	}
}

/*
==========================================================================
TECHNOLOGIES & ANNOTATIONS USED IN THIS PROJECT:
==========================================================================

1. @SpringBootApplication:
   The cornerstone of our app. It combines @Configuration, @EnableAutoConfiguration,
   and @ComponentScan, allowing the app to start automatically with minimal setup.

2. @EnableCaching & CacheManager:
   Implemented to optimize performance. By caching stock data in RAM, we prevent
   hitting external API rate limits and ensure the dashboard loads instantly
   for the user.

3. @EnableScheduling:
   Crucial for the "Rebalancing" logic. It allows the server to run background
   tasks (like the Wikipedia Scraper) at specific intervals without user intervention.

4. Dependency Injection (@Bean):
   We use Java-based configuration to define the CacheManager bean, which
   Spring then manages and provides to other parts of the application (like Controllers).

5. Spring Application Context:
   Managed by SpringApplication.run(), it handles the lifecycle of all our
   services, controllers, and components.
==========================================================================
*/