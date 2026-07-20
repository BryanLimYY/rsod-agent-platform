import request from "@/utils/request";

export function loginApi(data) {
  return request({
    url: "/api/auth/login",
    method: "POST",
    data,
  });
}

export function registerApi(data) {
  return request({
    url: "/api/auth/register",
    method: "POST",
    data,
  });
}

export function getCurrentUserApi() {
  return request({
    url: "/api/auth/me",
    method: "GET",
  });
}

export function updateProfileApi(data) {
  return request({
    url: "/api/auth/profile",
    method: "PUT",
    data,
  });
}

export function changePasswordApi(data) {
  return request({
    url: "/api/auth/password",
    method: "PUT",
    data,
  });
}
