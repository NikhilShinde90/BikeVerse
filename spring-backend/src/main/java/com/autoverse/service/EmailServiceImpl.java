package com.autoverse.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendPasswordResetOtp(
            String toEmail,
            String userName,
            String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject(
                "AutoVerse - Password Reset Verification"
        );

        String name =
                userName == null || userName.isBlank()
                        ? "User"
                        : userName.trim();

        message.setText(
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
                + "AutoVerse Team"
        );

        try {

            mailSender.send(message);

            // Never log OTP.
            log.info(
                    "Password reset email dispatched successfully"
            );

        } catch (MailException exception) {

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