package com.autoverse.service;

import com.autoverse.dto.LoginRequest;
import com.autoverse.dto.LoginResponse;
import com.autoverse.dto.RegistrationRequest;
import com.autoverse.dto.RegistrationResponse;
import com.autoverse.entity.User;

public interface UserService {

    LoginResponse login(
            LoginRequest request
    );

    RegistrationResponse register(
            RegistrationRequest request
    );

    User getProfile(
            String email
    );

    User updateProfile(
            User updatedUser
    );

    void updatePasswordByEmail(
            String email,
            String newPassword
    );
}