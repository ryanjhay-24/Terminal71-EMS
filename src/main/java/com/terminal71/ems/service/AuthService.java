package com.terminal71.ems.service;

import com.terminal71.ems.config.security.FirebaseTokenVerifier;
import com.terminal71.ems.config.security.JWTProvider;
import com.terminal71.ems.dto.AuthResponse;
import com.terminal71.ems.dto.LoginRequest;
import com.terminal71.ems.dto.RegisterRequest;
import com.terminal71.ems.service.UserService.AuthProfileSnapshot;
import com.terminal71.ems.exception.RecordNotFoundException;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    @Autowired
    private FirebaseTokenVerifier tokenVerifier;

    @Autowired
    private JWTProvider jwtProvider;

    @Autowired
    private UserService userService;

    private static final String USERS_COLLECTION = "users";
    
    // Simple thread-safe cache to hold generated email verification codes (Email -> OTP)
    private final Map<String, String> otpCache = new ConcurrentHashMap<>();

    public AuthResponse registerUser(RegisterRequest request) throws Exception {
        Map<String, Object> firebaseClaims = new HashMap<>();
        
        // 1. Verify the identity token with Firebase Admin Infrastructure
        boolean isValid = tokenVerifier.verifyToken(request.getFirebaseToken(), firebaseClaims);
        if (!isValid) {
            throw new IllegalArgumentException("Invalid or expired Firebase ID token.");
        }

        String uid = (String) firebaseClaims.get("uid");
        String email = (String) firebaseClaims.get("email");
        String name = (String) firebaseClaims.get("name");

        Firestore db = FirestoreClient.getFirestore();

        // 2. Cross-check database to prevent duplication conflicts
        boolean userExists = db.collection(USERS_COLLECTION).document(uid).get().get().exists();
        if (userExists) {
            throw new IllegalStateException("User profile already synchronized under this credential.");
        }

        // 3. Form initial setup map with defaults (Gamification Engine basics)
        Map<String, Object> userProfile = new HashMap<>();
        userProfile.put("uid", uid);
        userProfile.put("email", email);
        String displayName = (name != null && !name.isBlank()) ? name : request.getName();
        userProfile.put("name", displayName);
        userProfile.put("department", request.getDepartment());
        userProfile.put("rank", "Trainee"); // Default initial ranking
        userProfile.put("totalStars", 0);   // Base reward starting balance
        userProfile.put("accountStatus", "PENDING_VERIFICATION");
        
        // Strategic Role Claims Distribution Matrix
        long totalUsers = db.collection(USERS_COLLECTION).get().get().size();
        String assignedRole = (totalUsers == 0) ? "ROLE_SUPER_ADMIN" : "ROLE_EMPLOYEE";
        userProfile.put("role", assignedRole);

        // Save account state downstream to Firestore
        db.collection(USERS_COLLECTION).document(uid).set(userProfile).get();

        // 4. Trigger OTP fallback workflow
        sendOtpEmail(email);

        // Dispatch a local cryptographic JWT mapped with designated claims
        String applicationJwt = jwtProvider.generateToken(email, uid, toRoleList(assignedRole));

        return new AuthResponse(
                applicationJwt, uid, email, assignedRole,
                displayName,
                request.getDepartment(),
                "Trainee",
                0L,
                "PENDING_VERIFICATION"
        );
    }

    public AuthResponse loginUser(LoginRequest request) throws Exception {
        Map<String, Object> firebaseClaims = new HashMap<>();
        
        boolean isValid = tokenVerifier.verifyToken(request.getFirebaseToken(), firebaseClaims);
        if (!isValid) {
            throw new IllegalArgumentException("Invalid or expired Firebase ID token.");
        }

        String uid = (String) firebaseClaims.get("uid");
        Firestore db = FirestoreClient.getFirestore();

        var documentSnapshot = db.collection(USERS_COLLECTION).document(uid).get().get();
        if (!documentSnapshot.exists()) {
            throw new RecordNotFoundException("No internal user profile synced. Please register first.");
        }

        AuthProfileSnapshot profile = userService.getProfileSnapshot(uid);
        String applicationJwt = jwtProvider.generateToken(profile.email(), uid, toRoleList(profile.role()));

        return new AuthResponse(
                applicationJwt,
                uid,
                profile.email(),
                profile.role(),
                profile.name(),
                profile.department(),
                profile.rank(),
                profile.totalStars(),
                profile.accountStatus()
        );
    }
    
    public void sendOtpEmail(String email) {
        String generatedOtp = String.format("%06d", new Random().nextInt(999999));
        otpCache.put(email, generatedOtp);
        
        // Note: Replace with actual JavaMailSender implementation when outbound servers are configured
        System.out.println("=================================================");
        System.out.println("OUTBOUND OTP MAIL SIMULATION FOR: " + email);
        System.out.println("YOUR SECURE VERIFICATION CODE IS: " + generatedOtp);
        System.out.println("=================================================");
    }

    public boolean verifyEmailOtp(String email, String inputOtp) throws Exception {
        String registeredOtp = otpCache.get(email);
        if (registeredOtp != null && registeredOtp.equals(inputOtp)) {
            otpCache.remove(email); // Clear token after use
            
            Firestore db = FirestoreClient.getFirestore();
            var userDocs = db.collection(USERS_COLLECTION).whereEqualTo("email", email).get().get().getDocuments();
            
            if (!userDocs.isEmpty()) {
                String docId = userDocs.get(0).getId();
                db.collection(USERS_COLLECTION).document(docId).update("accountStatus", "ACTIVE").get();
            }
            return true;
        }
        return false;
    }

    public void processForgotPassword(String email) {
        System.out.println("Password recovery workflow triggered for address: " + email);
        // Integrate with Firebase Admin SDK generatePasswordResetLink(email) or standard email template
    }

    private static List<String> toRoleList(String role) {
        if (role == null || role.isBlank()) {
            return List.of("EMPLOYEE");
        }
        String normalized = role.startsWith("ROLE_") ? role.substring(5) : role;
        return List.of(normalized);
    }
}