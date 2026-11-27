// Shape of the authenticated session, matching the backend's
// /auth/login, /auth/refresh and /auth/me responses (see CLAUDE.md
// section 9 and the integration task's "Exact API contract").

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

export interface AuthSession {
  accessToken: string;
  user: SessionUser;
}
