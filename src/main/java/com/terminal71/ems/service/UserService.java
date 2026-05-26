package com.terminal71.ems.service;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import com.terminal71.ems.dto.UpdateUserRequest;
import com.terminal71.ems.dto.UserProfileDto;
import com.terminal71.ems.exception.RecordNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class UserService {

    private static final String USERS_COLLECTION = "users";

    public UserProfileDto getByUid(String uid) throws Exception {
        DocumentSnapshot doc = FirestoreClient.getFirestore()
                .collection(USERS_COLLECTION)
                .document(uid)
                .get()
                .get();

        if (!doc.exists()) {
            throw new RecordNotFoundException("User not found.");
        }
        return toDto(doc);
    }

    public List<UserProfileDto> listAll() throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        List<UserProfileDto> users = new ArrayList<>();
        for (DocumentSnapshot doc : db.collection(USERS_COLLECTION).get().get().getDocuments()) {
            users.add(toDto(doc));
        }
        return users;
    }

    public UserProfileDto update(String uid, UpdateUserRequest request) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        var ref = db.collection(USERS_COLLECTION).document(uid);
        if (!ref.get().get().exists()) {
            throw new RecordNotFoundException("User not found.");
        }

        Map<String, Object> updates = new HashMap<>();
        if (request.getName() != null && !request.getName().isBlank()) {
            updates.put("name", request.getName());
        }
        if (request.getDepartment() != null && !request.getDepartment().isBlank()) {
            updates.put("department", request.getDepartment());
        }
        if (request.getRank() != null && !request.getRank().isBlank()) {
            updates.put("rank", request.getRank());
        }

        if (!updates.isEmpty()) {
            ref.update(updates).get();
        }
        return getByUid(uid);
    }

    public void delete(String uid) throws Exception {
        var ref = FirestoreClient.getFirestore().collection(USERS_COLLECTION).document(uid);
        if (!ref.get().get().exists()) {
            throw new RecordNotFoundException("User not found.");
        }
        ref.delete().get();
    }

    public AuthProfileSnapshot getProfileSnapshot(String uid) throws Exception {
        DocumentSnapshot doc = FirestoreClient.getFirestore()
                .collection(USERS_COLLECTION)
                .document(uid)
                .get()
                .get();

        if (!doc.exists()) {
            throw new RecordNotFoundException("User not found.");
        }

        return new AuthProfileSnapshot(
                doc.getString("email"),
                doc.getString("role"),
                doc.getString("name"),
                doc.getString("department"),
                doc.getString("rank"),
                doc.contains("totalStars") ? doc.getLong("totalStars") : 0L,
                doc.getString("accountStatus")
        );
    }

    private UserProfileDto toDto(DocumentSnapshot doc) {
        return new UserProfileDto(
                doc.getId(),
                doc.getString("email"),
                doc.getString("name"),
                doc.getString("department"),
                doc.getString("rank"),
                doc.contains("totalStars") ? doc.getLong("totalStars") : 0L,
                doc.getString("role"),
                doc.getString("accountStatus")
        );
    }

    public record AuthProfileSnapshot(
            String email,
            String role,
            String name,
            String department,
            String rank,
            Long totalStars,
            String accountStatus
    ) {}
}
