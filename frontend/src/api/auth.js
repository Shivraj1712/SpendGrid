import apiClient from "./client";

export async function registerUser({ name, email, password }) {
  const { data } = await apiClient.post(
    "/user/register",
    { name, email, password },
    { skipAuthRedirect: true, skipUnauthorizedHandler: true }
  );
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post(
    "/user/login",
    { email, password },
    { skipAuthRedirect: true, skipUnauthorizedHandler: true }
  );
  return data;
}

export async function logoutUser() {
  const { data } = await apiClient.post("/user/logout");
  return data;
}

export async function getProfile(config = {}) {
  const { data } = await apiClient.get("/user/profile", config);
  return data;
}

export async function updateProfile({ name, email }) {
  const { data } = await apiClient.put("/user/profile", { name, email });
  return data;
}

export async function updatePassword({ password }) {
  const { data } = await apiClient.put("/user/password", { password });
  return data;
}

