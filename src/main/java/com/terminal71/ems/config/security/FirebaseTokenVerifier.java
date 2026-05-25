package com.terminal71.ems.config.security;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
public class FirebaseTokenVerifier {

    /**
     * Verifies a Firebase ID token string sent from the client application.
     * * @param idToken The raw Firebase ID token from the client's Authorization header
     * @param claimsMap A mutable map to be populated with extracted user metadata
     * @return true if the token is completely valid and verified; false otherwise
     */
    public boolean verifyToken(String idToken, Map<String, Object> claimsMap) {
        try {
            // Talk to Firebase via the Admin SDK to verify integrity and expiration status
            FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(idToken);
            
            if (decodedToken != null) {
                // Populate the shared claims map with user data from the verified token
                claimsMap.put("uid", decodedToken.getUid());
                claimsMap.put("email", decodedToken.getEmail());
                claimsMap.put("name", decodedToken.getName());
                claimsMap.put("picture", decodedToken.getPicture());
                
                // You can also capture custom user claims assigned inside Firebase Console if any exist
                claimsMap.put("firebaseClaims", decodedToken.getClaims());
                
                return true;
            }
        } catch (Exception e) {
            // Token is expired, malformed, revoked, or signature checking failed
            System.err.println("Firebase Token Verification Failed: " + e.getMessage());
        }
        return false;
    }
}