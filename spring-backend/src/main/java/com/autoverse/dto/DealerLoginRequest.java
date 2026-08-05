package com.autoverse.dto;

public class DealerLoginRequest {

    private String name;
    private String password;

    public DealerLoginRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPassword() {	
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}