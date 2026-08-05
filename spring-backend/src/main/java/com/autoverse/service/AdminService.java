package com.autoverse.service;

import com.autoverse.dto.AdminLoginRequest;
import com.autoverse.dto.AdminLoginResponse;

public interface AdminService {

    AdminLoginResponse login(AdminLoginRequest request);
}