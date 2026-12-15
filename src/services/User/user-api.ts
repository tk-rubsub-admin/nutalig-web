/* eslint-disable prettier/prettier */
import { api } from 'api/api';
import {
    CreateNewUserRequest,
    CreateTemporaryCredentialRequest,
    GetAllRole,
    GetAllRolePermission,
    InviteLineRegistrationResponse,
    SearchUserRequest,
    UpdateRolePermissionRequest,
    UpdateLineConnectRequest
} from './user-type';

export const getAllUserRole = async () => {
    const response: GetAllRole = await api
        .get(`/v1/user/roles`)
        .then((response) => response.data);
    return response.data;
};

export const getAllRolePermissions = async () => {
    const response: GetAllRolePermission = await api
        .get(`/v1/admin/role-permissions`)
        .then((response) => response.data);
    return response.data;
};

export const updateRolePermissions = async (data: UpdateRolePermissionRequest) => {
    const response: GetAllRolePermission = await api
        .patch(`/v1/admin/role-permissions`, data)
        .then((response) => response.data);
    return response.data;
};

export const createUser = async (data: CreateNewUserRequest) => {
    const response = await api
        .post(`/v1/users`, data)
        .then((response) => response.data);
    return response;
};

export const searchUser = async (data: SearchUserRequest, page: number, size: number) => {
    const response = await api
        .post(`/v1/users/search`, data, {
            params: {
                page,
                size
            }
        })
        .then((response) => response.data);
    return response;
}

export const updateActiveInactiveUser = async (userId: string, status: string) => {
    const response = await api
        .patch(`/v1/users/${userId}/status/${status}`)
        .then((response) => response.data);
    return response;
};

export const resetUserPassword = async (userId: string) => {
    const response = await api
        .post(`/v1/users/${userId}/reset-password`)
        .then((response) => response.data);
    return response;
};

export const deleteUser = async (userId: string) => {
    const response = await api
        .delete(`/v1/users/${userId}`)
        .then((response) => response.data);
    return response;
};

export const updateLineConnect = async (req: UpdateLineConnectRequest) => {
    const response = await api
        .post(`/v1/users/line-connect`, req)
        .then((response) => response.data);
    return response;
}

export const inviteLineRegistration = async (userId: string): Promise<InviteLineRegistrationResponse> => {
    const response = await api
        .post(`/v1/admin/users/${userId}/invite-line-registration`)
        .then((response) => response.data);
    return response;
};

export const resetLineBinding = async (userId: string) => {
    const response = await api
        .post(`/v1/admin/users/${userId}/reset-line-binding`)
        .then((response) => response.data);
    return response;
};

export const createTemporaryCredential = async (data: CreateTemporaryCredentialRequest) => {
    const response = await api.post('/v1/admin/temporary-credentials', data);
    return response.data;
};

export const revokeTemporaryCredential = async (id: number) => {
    const response = await api.delete(`/v1/admin/temporary-credentials/${id}`);
    return response.data;
};

export const revokeTemporaryCredentialByUsername = async (username: string) => {
    const response = await api.delete(
        `/v1/admin/temporary-credentials/by-username/${encodeURIComponent(username)}`
    );
    return response.data;
};
