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
}