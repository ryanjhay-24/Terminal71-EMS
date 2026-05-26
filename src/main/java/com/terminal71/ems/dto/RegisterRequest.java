package com.terminal71.ems.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String firebaseToken;
    private String name;
    private String department;
}