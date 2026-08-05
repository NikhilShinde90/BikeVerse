package com.autoverse.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_ATTEMPTS = 5;

    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom =
            new SecureRandom();

    private final Map<String, OtpData> otpStorage =
            new ConcurrentHashMap<>();

    public AuthService(
            EmailService emailService,
            PasswordEncoder passwordEncoder) {

        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // SEND OTP
    // ==========================================

    public void sendPasswordResetOtp(
            String email,
            String userName) {

        String normalizedEmail =
                normalizeEmail(email);

        String otp = generateOtp();

        String otpHash =
                passwordEncoder.encode(otp);

        LocalDateTime expiry =
                LocalDateTime.now()
                        .plusMinutes(
                                OTP_EXPIRY_MINUTES
                        );

        otpStorage.put(
                normalizedEmail,
                new OtpData(
                        otpHash,
                        expiry,
                        false,
                        0
                )
        );

        try {

            emailService.sendPasswordResetOtp(
                    normalizedEmail,
                    userName,
                    otp
            );

        } catch (RuntimeException exception) {

            // Don't leave a usable OTP if email failed.
            otpStorage.remove(normalizedEmail);

            throw exception;
        }
    }

    // ==========================================
    // VERIFY OTP
    // ==========================================

    public boolean verifyOtp(
            String email,
            String otp) {

        if (email == null ||
                email.isBlank() ||
                otp == null ||
                !otp.matches("\\d{6}")) {

            return false;
        }

        String normalizedEmail =
                normalizeEmail(email);

        OtpData data =
                otpStorage.get(normalizedEmail);

        if (data == null) {
            return false;
        }

        if (LocalDateTime.now()
                .isAfter(data.expiry())) {

            otpStorage.remove(normalizedEmail);

            return false;
        }

        if (data.attempts() >= MAX_ATTEMPTS) {

            otpStorage.remove(normalizedEmail);

            return false;
        }

        if (!passwordEncoder.matches(
                otp,
                data.otpHash())) {

            otpStorage.put(
                    normalizedEmail,
                    new OtpData(
                            data.otpHash(),
                            data.expiry(),
                            false,
                            data.attempts() + 1
                    )
            );

            return false;
        }

        otpStorage.put(
                normalizedEmail,
                new OtpData(
                        data.otpHash(),
                        data.expiry(),
                        true,
                        data.attempts()
                )
        );

        return true;
    }

    // ==========================================
    // CHECK VERIFIED OTP
    // ==========================================

    public boolean isOtpVerified(
            String email,
            String otp) {

        if (email == null ||
                email.isBlank() ||
                otp == null ||
                !otp.matches("\\d{6}")) {

            return false;
        }

        String normalizedEmail =
                normalizeEmail(email);

        OtpData data =
                otpStorage.get(normalizedEmail);

        if (data == null ||
                !data.verified()) {

            return false;
        }

        if (LocalDateTime.now()
                .isAfter(data.expiry())) {

            otpStorage.remove(normalizedEmail);

            return false;
        }

        return passwordEncoder.matches(
                otp,
                data.otpHash()
        );
    }

    // ==========================================
    // CLEAR OTP
    // ==========================================

    public void clearOtp(String email) {

        if (email == null ||
                email.isBlank()) {

            return;
        }

        otpStorage.remove(
                normalizeEmail(email)
        );
    }

    // ==========================================
    // GENERATE OTP
    // ==========================================

    private String generateOtp() {

        int number =
                100000
                        + secureRandom.nextInt(900000);

        return String.valueOf(number);
    }

    // ==========================================
    // NORMALIZE EMAIL
    // ==========================================

    private String normalizeEmail(
            String email) {

        if (email == null ||
                email.isBlank()) {

            throw new IllegalArgumentException(
                    "Email is required"
            );
        }

        return email
                .trim()
                .toLowerCase();
    }

    // ==========================================
    // OTP DATA
    // ==========================================

    private record OtpData(
            String otpHash,
            LocalDateTime expiry,
            boolean verified,
            int attempts) {
    }
}