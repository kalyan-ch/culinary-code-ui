import { apiClient } from "./client";
import type { TagDTO } from "./types";

export function getTags() {
  return apiClient.get<TagDTO[]>("/api/v1/tags");
}
