package com.autoverse.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.autoverse.dto.LoginRequest;
import com.autoverse.dto.RegistrationRequest;
import com.autoverse.entity.User;
import com.autoverse.repository.UserRepository;
import com.autoverse.service.AuthService;
import com.autoverse.service.UserService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserService userService;
    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(
            UserService userService,
            AuthService authService,
            UserRepository userRepository) {

        this.userService = userService;
        this.authService = authService;
        this.userRepository = userRepository;
    }

    // ==========================================
    // REGISTER
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegistrationRequest request) {

        return ResponseEntity.ok(
                userService.register(request)
        );
    }

    // ==========================================
    // LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                userService.login(request)
        );
    }

    // ==========================================
    // SEND PASSWORD RESET OTP
    // ==========================================

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody Map<String, String> request) {

        String email =
                request.get("email");

        if (email == null ||
                email.isBlank()) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    "Email is required"
                            )
                    );
        }

        String normalizedEmail =
                email.trim().toLowerCase();

        Optional<User> optionalUser =
                userRepository.findByEmail(
                        normalizedEmail
                );

        /*
         * Important:
         * Return the same response even when
         * the account doesn't exist.
         */
        if (optionalUser.isPresent()) {

            User user =
                    optionalUser.get();

            authService.sendPasswordResetOtp(
                    normalizedEmail,
                    user.getName()
            );
        }

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "If an account exists for this email, "
                                + "a verification code has been sent."
                )
        );
    }

    // ==========================================
    // VERIFY OTP
    // ==========================================

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
            @RequestBody Map<String, String> request) {

        String email =
                request.get("email");

        String otp =
                request.get("otp");

        boolean valid =
                authService.verifyOtp(
                        email,
                        otp
                );

        if (!valid) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    "Invalid or expired verification code"
                            )
                    );
        }

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Verification successful"
                )
        );
    }

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {

        String email =
                request.get("email");

        String otp =
                request.get("otp");

        String newPassword =
                request.get("newPassword");

        if (!authService.isOtpVerified(
                email,
                otp)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    "Verification code is invalid or expired"
                            )
                    );
        }

        userService.updatePasswordByEmail(
                email,
                newPassword
        );

        /*
         * OTP becomes unusable immediately
         * after password reset.
         */
        authService.clearOtp(email);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Password reset successfully"
                )
        );
    }
}