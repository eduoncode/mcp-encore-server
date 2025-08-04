import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthenticatedApiClient } from "./auth";
import { AxiosRequestConfig, AxiosResponse } from "axios";

// Mock AzureAuthenticatedAxios internals
vi.mock("./core/AzureAuthenticatedAxios", () => {
  return {
    AzureAuthenticatedAxios: class {
      axios = { request: vi.fn() };
      constructor() {}
    },
  };
});

describe("AuthenticatedApiClient", () => {
  let client: AuthenticatedApiClient;

  beforeEach(() => {
    client = new AuthenticatedApiClient();
  });

  it("deve chamar axios.request e retornar a resposta", async () => {
    const mockResponse = { data: { ok: true } } as AxiosResponse;
    // @ts-expect-error: mockResolvedValueOnce é injetado por vi
    client.axios.request.mockResolvedValueOnce(mockResponse);
    const config: AxiosRequestConfig = { method: "GET", url: "/test" };
    const response = await client.call(config);
    expect(response).toBe(mockResponse);
  });

  it("deve lançar erro e logar se axios.request falhar", async () => {
    const error = new Error("fail");
    // @ts-expect-error: mockRejectedValueOnce é injetado por vi
    client.axios.request.mockRejectedValueOnce(error);
    const config: AxiosRequestConfig = { method: "GET", url: "/fail" };
    await expect(client.call(config)).rejects.toThrow("fail");
  });
});
