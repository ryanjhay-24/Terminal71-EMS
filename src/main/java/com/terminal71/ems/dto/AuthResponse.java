package com.terminal71.ems.dto;

import lombok.Data;
import lombok.AllArgsConstructor;

@AllArgsConstructor
@Data
public class AuthResponse {
    private String localJwt;
    private String uid;
    private String email;
    private String role;
    private String name;
    private String department;
    private String rank;
    private Long totalStars;
    private String accountStatus;
}