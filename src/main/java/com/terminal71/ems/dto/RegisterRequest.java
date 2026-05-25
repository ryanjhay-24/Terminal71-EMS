package com.terminal71.ems.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String firebaseToken;
    private String department;
    // Additional initial setup metadata requested during registration
}