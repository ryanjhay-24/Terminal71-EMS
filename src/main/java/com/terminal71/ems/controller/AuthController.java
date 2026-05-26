package com.terminal71.ems.controller;

import com.terminal71.ems.dto.AuthResponse;
import com.terminal71.ems.dto.LoginRequest;
import com.terminal71.ems.dto.RegisterRequest;
import com.terminal71.ems.dto.VerifyEmailRequest;
import com.terminal71.ems.dto.ForgotPasswordRequest;
import com.terminal71.ems.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            System.out.println("AuthController: register endpoint hit");
            AuthResponse response = authService.registerUser(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            System.out.println("AuthController: login endpoint hit");
            AuthResponse response = authService.loginUser(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyEmailRequest request) throws Exception {
        boolean isVerified = authService.verifyEmailOtp(request.getEmail(), request.getOtp());
        if (isVerified) {
            return ResponseEntity.ok(Map.of("message", "Email verification successful. Account is now ACTIVE."));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Invalid or expired OTP code."));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required."));
        }
        authService.processForgotPassword(request.getEmail());
        return ResponseEntity.ok(Map.of("message", "Password recovery details dispatched if the account exists."));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // Stateless architecture: the client logs out by deleting the JWT on their end.
        return ResponseEntity.ok(Map.of("message", "Session invalidated. Please delete local token storage keys."));
    }
}