package com.autoverse.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            // Disable CSRF for REST API development
            .csrf(csrf -> csrf.disable())

            // Enable CORS
            .cors(Customizer.withDefaults())

            // Authorization configuration
            .authorizeHttpRequests(auth -> auth

                // Authentication endpoints
                .requestMatchers(
                        "/api/auth/**"
                ).permitAll()

                // Backend health check
                .requestMatchers(
                        "/api/ping"
                ).permitAll()

                // Uploaded images
                .requestMatchers(
                        "/uploads/**"
                ).permitAll()

                // Other AutoVerse APIs
                .requestMatchers(
                        "/api/**"
                ).permitAll()

                // Everything else
                .anyRequest().permitAll()
            )

            // Disable default Spring login page
            .formLogin(form -> form.disable())

            // Disable HTTP Basic authentication
            .httpBasic(httpBasic -> httpBasic.disable());

        return http.build();
    }
}