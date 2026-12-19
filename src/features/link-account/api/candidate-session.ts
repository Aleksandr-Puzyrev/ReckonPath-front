import { apiClient, readData, readEmpty } from "@shared/api";

export const readSavedProgress = async (token: string) =>
  readData(await apiClient.GET("/me/progress", { headers: { Authorization: `Bearer ${token}` } }));

export const revokeCandidateSession = async (token: string) => {
  const response = await apiClient.POST("/auth/logout", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.response.status !== 401) readEmpty(response);
};
