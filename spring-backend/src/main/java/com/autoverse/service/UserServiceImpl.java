package com.autoverse.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.autoverse.dto.LoginRequest;
import com.autoverse.dto.LoginResponse;
import com.autoverse.dto.RegistrationRequest;
import com.autoverse.dto.RegistrationResponse;
import com.autoverse.entity.User;
import com.autoverse.repository.UserRepository;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository repository,
                           PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================================
    // LOGIN
    // =========================================

    @Override
    public LoginResponse login(LoginRequest request) {

        if (request == null
                || request.getEmail() == null
                || request.getPassword() == null) {

            return new LoginResponse(
                    null,
                    null,
                    null,
                    null,
                    false,
                    "Email and password are required"
            );
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        Optional<User> optionalUser = repository.findByEmail(email);

        if (optionalUser.isEmpty()) {

            return new LoginResponse(
                    null,
                    null,
                    null,
                    null,
                    false,
                    "User not found"
            );
        }

        User user = optionalUser.get();

        String storedPassword = user.getPassword();

        if (storedPassword == null || !storedPassword.startsWith("$2")) {

            return new LoginResponse(
                    null,
                    null,
                    null,
                    null,
                    false,
                    "Your password needs to be reset. Please use Forgot Password."
            );
        }

        if (!passwordEncoder.matches(request.getPassword(), storedPassword)) {

            return new LoginResponse(
                    null,
                    null,
                    null,
                    null,
                    false,
                    "Invalid credentials"
            );
        }

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                true,
                "Login Successful"
        );
    }

    // =========================================
    // REGISTER
    // =========================================

    @Override
    public RegistrationResponse register(RegistrationRequest request) {

        if (request == null
                || request.getName() == null
                || request.getEmail() == null
                || request.getPassword() == null) {

            return new RegistrationResponse(
                    false,
                    "Name, email and password are required"
            );
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        if (repository.existsByEmail(email)) {

            return new RegistrationResponse(
                    false,
                    "Email already exists"
            );
        }

        if (request.getPassword().length() < 6) {

            return new RegistrationResponse(
                    false,
                    "Password must contain at least 6 characters"
            );
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        String role = request.getRole();

        if (role == null || role.isBlank()) {
            role = "USER";
        }

        user.setRole(role);

        repository.save(user);

        return new RegistrationResponse(
                true,
                "Registration Successful"
        );
    }

    // =========================================
    // GET PROFILE
    // =========================================

    @Override
    @Transactional(readOnly = true)
    public User getProfile(String email) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        return repository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // =========================================
    // UPDATE PROFILE
    // =========================================

    @Override
    public User updateProfile(User updatedUser) {

        if (updatedUser == null || updatedUser.getEmail() == null) {
            throw new RuntimeException("User email is required");
        }

        User existingUser = repository
                .findByEmail(updatedUser.getEmail().trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        existingUser.setName(updatedUser.getName());
        existingUser.setPhone(updatedUser.getPhone());
        existingUser.setAddress(updatedUser.getAddress());

        return repository.save(existingUser);
    }

    // =========================================
    // UPDATE PASSWORD
    // =========================================

    @Override
    public void updatePasswordByEmail(String email,
                                      String newPassword) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters");
        }

        User user = repository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));

        user.setResetToken(null);
        user.setResetTokenExpiry(null);

        repository.save(user);
    }
}