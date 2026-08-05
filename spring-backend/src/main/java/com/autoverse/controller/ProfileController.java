package com.autoverse.controller;

import org.springframework.web.bind.annotation.*;

import com.autoverse.entity.User;
import com.autoverse.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class ProfileController {

    private final UserService service;

    public ProfileController(UserService service) {
        this.service = service;
    }

    // ==========================
    // GET PROFILE
    // ==========================
    @GetMapping("/profile/{email}")
    public User getProfile(@PathVariable String email) {
        return service.getProfile(email);
    }

    // ==========================
    // UPDATE PROFILE
    // ==========================
    @PutMapping("/profile")
    public User updateProfile(@RequestBody User user) {
        return service.updateProfile(user);
    }

}