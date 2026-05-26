package com.terminal71.ems.dto;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private String department;
    private String rank;
}
