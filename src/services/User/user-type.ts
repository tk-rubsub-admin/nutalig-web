import { Pagination } from 'services/general-type';

export interface LoginRequest {
  userId: string;
}

export interface TemporaryLoginRequest {
  username: string;
  password: string;
  deviceType: AppSessionDeviceType;
}

export interface CreateTemporaryCredentialRequest {
  userId: string;
  username: string;
  password: string;
  expiresAt: string;
}

export interface TemporaryCredential {
  id: number;
  username: string;
  userId: string;
  displayName?: string | null;
  expiresAt: string;
  enabled: boolean;
  lastLoginAt?: string | null;
  revokedAt?: string | null;
}

export type AppSessionDeviceType = 'DESKTOP' | 'MOBILE';

export interface LoginResponse {
  status: string;
  data: { token: string };
}

export interface UserProfileResponse {
  id: string;
  username: string;
  email: string;
  role: Role;
  status: string;
  permissions: string[];
  displayName: string;
  pictureUrl: string;
  salesId: string;
  employeeId: string;
  lineUserId?: string | null;
  lineDisplayName?: string | null;
  lineEmail?: string | null;
  lineProfileImageUrl?: string | null;
}

export interface SearchUserResponse extends Response {
  data: {
    users: UserProfileResponse[];
    pagination: Pagination;
  };
}

export interface SearchUserRequest {
  usernameContain: string;
  roleNameEqual: string;
  roleIn: string[];
  activeEqual: string;
  companyIdEqual: string;
}

export interface GetAllRole {
  data: Role[];
}

export interface Role {
  roleCode: string;
  roleNameTh: string;
  roleNameEn: string;
}

export interface Permission {
  code: string;
  nameTh?: string | null;
  nameEn?: string | null;
  group?: string | null;
}

export interface RolePermission extends Role {
  permissions: Permission[];
}

export type UpdateRolePermissionRequest = Record<string, Record<string, boolean>>;

export interface GetAllRolePermission {
  data: RolePermission[];
}

export interface CreateNewUserRequest {
  roleCode: string;
  employeeId: string;
}

export interface UpdateUserRequest {
  email: string;
  role: string;
  companyId: string;
}

export interface GoogleCredentialRequest {
  credential: string | undefined;
}

export interface LineLoginRequest {
  accessToken: string;
  idToken: string;
  deviceType: AppSessionDeviceType;
}

export interface LineRegisterRequest extends LineLoginRequest {
  token: string;
}

export interface LineRegisterValidationData {
  valid?: boolean;
  status?: string;
  username?: string;
  displayName?: string;
  email?: string;
  invitedAt?: string;
  inviteExpiresAt?: string;
  registeredAt?: string;
  message?: string;
}

export interface LineRegisterValidationResponse {
  status?: string;
  message?: string;
  data?: LineRegisterValidationData;
}

export interface InviteLineRegistrationResponse {
  status?: string;
  message?: string;
  data?: {
    token?: string;
    inviteToken?: string;
    inviteUrl?: string;
    registrationUrl?: string;
    url?: string;
  };
}

export interface SearchRoleResponse {
  data: Role[];
}

export interface Company {
  id: string;
  nameTh: string;
  nameEn: string;
  status: string;
  email: string;
  taxId: string;
  address: string;
  branchCode: string;
  branchName: string;
  phoneNumber: string;
  createdDate: string;
  updatedDate: string;
}

export interface UpdateLineConnectRequest {
  userId: string;
  lineUserId: string;
}
