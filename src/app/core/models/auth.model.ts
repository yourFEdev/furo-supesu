export interface User {
  _id: string;
  id:string;
  name: string;
  email: string;
  avatar?: string;
  createdAt?: string;
}


export interface GoogleLoginRequest {
  idToken: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
  };
}

export interface MeResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}
