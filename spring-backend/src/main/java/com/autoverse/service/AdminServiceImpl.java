package com.autoverse.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.autoverse.dto.AdminLoginRequest;
import com.autoverse.dto.AdminLoginResponse;
import com.autoverse.entity.Admin;
import com.autoverse.repository.AdminRepository;

@Service
public class AdminServiceImpl implements AdminService {

    private final AdminRepository repository;

    public AdminServiceImpl(
            AdminRepository repository) {
        this.repository = repository;
    }

    @Override
    public AdminLoginResponse login(
            AdminLoginRequest request) {

        Optional<Admin> optionalAdmin =
                repository.findByUsername(
                        request.getUsername());

        if (optionalAdmin.isPresent()) {
            Admin admin = optionalAdmin.get();

            if (admin.getPassword()
                    .equals(request.getPassword())) {

                return new AdminLoginResponse(
                        admin.getUsername(),
                        admin.getRole(),
                        true,
                        "Login Successful"
                );
            }
        }

        return new AdminLoginResponse(
                null,
                null,
                false,
                "Invalid Credentials"
        );
    }
}