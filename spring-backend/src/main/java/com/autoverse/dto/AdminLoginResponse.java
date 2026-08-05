package com.autoverse.dto;

public class AdminLoginResponse {

    private String username;
    private String role;
    private boolean success;
    private String message;

    public AdminLoginResponse(
            String username,
            String role,
            boolean success,
            String message) {
        this.username = username;
        this.role = role;
        this.success = success;
        this.message = message;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }
}