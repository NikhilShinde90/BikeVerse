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

    @Value("${resend.api.key}")
    private String resendApiKey;

    @Value("${resend.from.email}")
    private String fromEmail;

    public EmailServiceImpl(RestClient.Builder builder) {

        this.restClient = builder
                .baseUrl("https://api.resend.com")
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

        Map<String, Object> requestBody = new HashMap<>();

        requestBody.put(
                "from",
                "AutoVerse <" + fromEmail + ">"
        );

        requestBody.put(
                "to",
                List.of(toEmail)
        );

        requestBody.put(
                "subject",
                "AutoVerse - Password Reset Verification"
        );

        requestBody.put(
                "text",
                emailBody
        );

        try {

            restClient.post()
                    .uri("/emails")
                    .header(
                            "Authorization",
                            "Bearer " + resendApiKey
                    )
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .toBodilessEntity();

            log.info(
                    "Password reset email dispatched successfully"
            );

        } catch (Exception exception) {

            log.error(
                    "Failed to dispatch password reset email",
                    exception
            );

            throw new RuntimeException(
                    "Unable to send verification email"
            );
        }
    }
}