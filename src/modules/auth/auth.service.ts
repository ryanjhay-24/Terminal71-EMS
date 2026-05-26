import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut as firebaseSignOut,
    sendPasswordResetEmail
  } from "firebase/auth";
  import { auth } from "../../lib/firebase";
  import api from "../../lib/axios";
  import { useAuthStore } from "../../store/auth.store";
  import { AuthResponse, UserProfile } from "../../types/auth.types";
  
  export const authService = {
    /**
     * 1. Register a new user account
     * Creates credentials in Firebase, fetches the client token, and registers with Spring Boot backend
     */
    register: async (email: string, password: string, name: string, department: string) => {
      // A. Create the account on Firebase Client Side
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // B. Extract the critical identity token string
      const firebaseToken = await firebaseUser.getIdToken();
  
      // C. Forward payload directly to Spring Boot backend register endpoint
      const response = await api.post<AuthResponse>("/auth/register", {
        firebaseToken,
        name,
        department,
      });
  
      const data = response.data;
  
      // D. Build local reference data structure
      const initialProfile: UserProfile = {
        uid: data.uid,
        email: data.email,
        name: data.name ?? name,
        department: data.department ?? department,
        rank: data.rank ?? "Trainee",
        totalStars: data.totalStars ?? 0,
        role: data.role,
        accountStatus: data.accountStatus ?? "PENDING_VERIFICATION",
      };
  
      // E. Synchronize into global state store
      useAuthStore.getState().setToken(data.localJwt);
      useAuthStore.getState().setUser(initialProfile);
  
      return initialProfile;
    },
  
    /**
     * 2. Log in an existing user
     * Authenticates against Firebase, extracts token, passes to Spring Boot backend to fetch user profile
     */
    login: async (email: string, password: string) => {
      // A. Verify credentials against Firebase servers
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
  
      // B. Extract identity token string
      const firebaseToken = await firebaseUser.getIdToken();
  
      // C. Swap Firebase Token for our internal Spring Boot JWT
      const response = await api.post<AuthResponse>("/auth/login", { firebaseToken });
      const data = response.data;
  
      // D. Fetch user profile from database using the fresh token session
      // (Note: Since we have a backend User API, we grab the full Firestore profile state)
      useAuthStore.getState().setToken(data.localJwt);

      const userProfile: UserProfile = {
        uid: data.uid,
        email: data.email,
        name: data.name ?? firebaseUser.displayName ?? data.email,
        department: data.department ?? "",
        rank: data.rank ?? "Trainee",
        totalStars: data.totalStars ?? 0,
        role: data.role,
        accountStatus: data.accountStatus ?? "ACTIVE",
      };

      useAuthStore.getState().setUser(userProfile);

      return userProfile;
    },
  
    /**
     * 3. Verify OTP code 
     * Upgrades user status from PENDING_VERIFICATION to ACTIVE
     */
    verifyEmailOtp: async (email: string, otp: string) => {
      const response = await api.post("/auth/verify-email", { email, otp });
      
      // Update local Zustand user profile status to ACTIVE if current user matches
      const currentUser = useAuthStore.getState().user;
      if (currentUser && currentUser.email === email) {
        useAuthStore.getState().setUser({
          ...currentUser,
          accountStatus: "ACTIVE"
        });
      }
      return response.data;
    },
  
    /**
     * 4. Forgot Password Workflow
     */
    forgotPassword: async (email: string) => {
      // Trigger Firebase Client flow and notify backend simultaneously
      await sendPasswordResetEmail(auth, email);
      const response = await api.post("/auth/forgot-password", { email });
      return response.data;
    },
  
    /**
     * 5. Logout Session
     */
    logout: async () => {
      try {
        await firebaseSignOut(auth);
      } catch (error) {
        console.error("Firebase signout error:", error);
      }
      // Clear custom backend headers and local states
      useAuthStore.getState().logout();
    }
  };