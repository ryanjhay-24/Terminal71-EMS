export interface UserProfile {
    uid: string;
    email: string;
    name: string;
    department: string;
    rank: string;       // Default from backend is "Trainee"
    totalStars: number; // Default from backend is 0
    role: string;       // e.g., "ROLE_SUPER_ADMIN", "ROLE_EMPLOYEE"
    accountStatus: "PENDING_VERIFICATION" | "ACTIVE";
  }
  
  export interface AuthResponse {
    localJwt: string;
    uid: string;
    email: string;
    role: string;
    name?: string;
    department?: string;
    rank?: string;
    totalStars?: number;
    accountStatus?: "PENDING_VERIFICATION" | "ACTIVE";
  }
  
  export interface AuthState {
    user: UserProfile | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setToken: (token: string | null) => void;
    setUser: (user: UserProfile | null) => void;
    logout: () => void;
  }