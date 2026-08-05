package com.autoverse.controller;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class HealthController {

    @GetMapping("/ping")
    public ResponseEntity<Map<String, Object>> ping() {

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("success", true);
        response.put("status", "UP");
        response.put(
                "message",
                "AutoVerse backend is running"
        );
        response.put(
                "service",
                "AutoVerse Backend"
        );
        response.put(
                "timestamp",
                LocalDateTime.now()
        );

        return ResponseEntity.ok(response);
    }
}