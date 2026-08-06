package com.autoverse.config;

import java.util.Arrays;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    // =========================================================
    // SECURITY CONFIGURATION
    // =========================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http

            // Disable CSRF because this is a REST API
            .csrf(csrf -> csrf.disable())

            // Enable CORS using corsConfigurationSource()
            .cors(Customizer.withDefaults())

            // Authorization rules
            .authorizeHttpRequests(auth -> auth

                // Authentication endpoints
                .requestMatchers(
                        "/api/auth/**"
                ).permitAll()

                // Health check
                .requestMatchers(
                        "/api/ping"
                ).permitAll()

                // Uploaded images
                .requestMatchers(
                        "/uploads/**"
                ).permitAll()

                // All AutoVerse/BikeVerse APIs
                .requestMatchers(
                        "/api/**"
                ).permitAll()

                // Everything else
                .anyRequest().permitAll()
            )

            // Disable Spring default login page
            .formLogin(form -> form.disable())

            // Disable HTTP Basic authentication
            .httpBasic(httpBasic -> httpBasic.disable());

        return http.build();
    }


    // =========================================================
    // CORS CONFIGURATION
    // =========================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        // -----------------------------------------------------
        // Allowed Frontend URLs
        // -----------------------------------------------------

        configuration.setAllowedOrigins(Arrays.asList(

                // Local Vite frontend
                "http://localhost:5173",

                // Vercel production frontend
                "https://bike-verse-five.vercel.app"
        ));

        // -----------------------------------------------------
        // Allowed HTTP methods
        // -----------------------------------------------------

        configuration.setAllowedMethods(Arrays.asList(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));

        // -----------------------------------------------------
        // Allowed request headers
        // -----------------------------------------------------

        configuration.setAllowedHeaders(Arrays.asList(
                "Authorization",
                "Content-Type",
                "Accept",
                "Origin",
                "X-Requested-With"
        ));

        // -----------------------------------------------------
        // Headers frontend is allowed to read
        // -----------------------------------------------------

        configuration.setExposedHeaders(Arrays.asList(
                "Authorization",
                "Content-Type"
        ));

        // Allow credentials such as Authorization headers
        configuration.setAllowCredentials(true);

        // Cache preflight response for 1 hour
        configuration.setMaxAge(3600L);

        // -----------------------------------------------------
        // Apply CORS configuration to entire backend
        // -----------------------------------------------------

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}