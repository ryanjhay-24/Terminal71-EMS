package com.terminal71.ems.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDto {
    private String uid;
    private String email;
    private String name;
    private String department;
    private String rank;
    private Long totalStars;
    private String role;
    private String accountStatus;
}
