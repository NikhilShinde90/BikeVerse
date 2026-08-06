package com.autoverse.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailServiceImpl.class);

    private final RestClient restClient;

    @Value("${brevo.api.key}")
    private String brevoApiKey;

    @Value("${brevo.from.email}")
    private String fromEmail;

    public EmailServiceImpl(RestClient.Builder builder) {

        this.restClient = builder
                .baseUrl("https://api.brevo.com/v3")
                .build();
    }

    @Override
    public void sendPasswordResetOtp(
            String toEmail,
            String userName,
            String otp) {

        String name =
                userName == null || userName.isBlank()
                        ? "User"
                        : userName.trim();

        String emailBody =
                "Hello " + name + ",\n\n"
                + "We received a request to reset your "
                + "AutoVerse account password.\n\n"
                + "Your verification code is:\n\n"
                + otp
                + "\n\n"
                + "This code will expire in 5 minutes.\n\n"
                + "Do not share this verification code "
                + "with anyone.\n\n"
                + "If you did not request a password reset, "
                + "you can safely ignore this email.\n\n"
                + "Regards,\n"
                + "AutoVerse Team";

        Map<String, Object> sender = new HashMap<>();
        sender.put("name", "AutoVerse");
        sender.put("email", fromEmail);

        Map<String, Object> recipient = new HashMap<>();
        recipient.put("email", toEmail);
        recipient.put("name", name);

        Map<String, Object> requestBody = new HashMap<>();

        requestBody.put("sender", sender);
        requestBody.put("to", List.of(recipient));
        requestBody.put(
                "subject",
                "AutoVerse - Password Reset Verification"
        );
        requestBody.put("textContent", emailBody);

        try {

            restClient.post()
                    .uri("/smtp/email")
                    .header("api-key", brevoApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .toBodilessEntity();

            log.info(
                    "Password reset email dispatched successfully via Brevo"
            );

        } catch (Exception exception) {

            log.error(
                    "Failed to dispatch password reset email via Brevo",
                    exception
            );

            throw new RuntimeException(
                    "Unable to send verification email"
            );
        }
    }
}