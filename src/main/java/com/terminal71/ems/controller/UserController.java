package com.terminal71.ems.controller;

import com.terminal71.ems.config.security.JWTProvider;
import com.terminal71.ems.dto.UpdateUserRequest;
import com.terminal71.ems.dto.UserProfileDto;
import com.terminal71.ems.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTProvider jwtProvider;

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> me(@RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) throws Exception {
        String uid = uidFromBearer(authHeader);
        return ResponseEntity.ok(userService.getByUid(uid));
    }

    @GetMapping
    public ResponseEntity<List<UserProfileDto>> listAll() throws Exception {
        return ResponseEntity.ok(userService.listAll());
    }

    @PutMapping("/{uid}")
    public ResponseEntity<UserProfileDto> update(
            @PathVariable String uid,
            @RequestBody UpdateUserRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader
    ) throws Exception {
        String callerUid = uidFromBearer(authHeader);
        UserProfileDto caller = userService.getByUid(callerUid);
        boolean isAdmin = caller.getRole() != null && caller.getRole().contains("ADMIN");
        if (!callerUid.equals(uid) && !isAdmin) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(userService.update(uid, request));
    }

    @DeleteMapping("/{uid}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<Map<String, String>> delete(@PathVariable String uid) throws Exception {
        userService.delete(uid);
        return ResponseEntity.ok(Map.of("message", "User deleted."));
    }

    private String uidFromBearer(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Missing bearer token.");
        }
        return jwtProvider.getUserIdFromToken(authHeader.substring(7));
    }
}
