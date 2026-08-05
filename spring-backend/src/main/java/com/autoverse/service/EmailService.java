package com.autoverse.service;

public interface EmailService {

    void sendPasswordResetOtp(
            String toEmail,
            String userName,
            String otp
    );
}