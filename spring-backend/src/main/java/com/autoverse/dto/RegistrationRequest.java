package com.autoverse.dto;

public class RegistrationRequest {

    private String name;
    private String email;
    private String password;
    private String role;

    public RegistrationRequest() {
    }

    public RegistrationRequest(
            String name,
            String email,
            String password,
            String role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    // ✅ ADD THIS
    public String getRole() {
        return role;
    }

    // ✅ ADD THIS
    public void setRole(String role) {
        this.role = role;
    }
}