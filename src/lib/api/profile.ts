import { apiClient } from "./client";
import type { Profile, ProfileRequest } from "./types";

const BASE = "/api/v1/profile";

/** Undefined until the user has saved one (the API answers 204). */
export function getProfile() {
  return apiClient.get<Profile | undefined>(BASE);
}

export function saveProfile(body: ProfileRequest) {
  return apiClient.put<Profile>(BASE, body);
}

export function deleteProfile() {
  return apiClient.delete<void>(BASE);
}
