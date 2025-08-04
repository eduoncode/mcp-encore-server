import { secret } from "encore.dev/config";
import { ClientSecretCredential, TokenCredential } from "@azure/identity";
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import NodeCache from "node-cache";

const tenantId = secret("AZURE_TENANT_ID");
const clientId = secret("AZURE_CLIENT_ID");
const clientSecret = secret("AZURE_CLIENT_SECRET");

const tokenCache = new NodeCache({ stdTTL: 300, checkperiod: 60 }); // 5 minutos padrão

export abstract class AzureAuthenticatedAxios {
  private credential: TokenCredential;
  private scope: string;
  private axiosInstance: AxiosInstance;
  private cacheKey: string;

  constructor(scope: string, axiosConfig?: AxiosRequestConfig) {
    this.credential = new ClientSecretCredential(
      tenantId() ?? "",
      clientId() ?? "",
      clientSecret() ?? ""
    );
    this.scope = scope;
    this.cacheKey = `azure_token_${scope}`;
    this.axiosInstance = axios.create(axiosConfig);
    this.setupInterceptors();
  }

  private async getToken(): Promise<string> {
    let token = tokenCache.get<string>(this.cacheKey);
    if (!token) {
      const result = await this.credential.getToken(this.scope);
      if (!result || !result.token) {
        throw new Error("Falha ao obter token Azure");
      }
      token = result.token;
      const ttl = result.expiresOnTimestamp
        ? Math.max(
            1,
            Math.floor((result.expiresOnTimestamp - Date.now()) / 1000) - 60
          )
        : 240;
      tokenCache.set(this.cacheKey, token, ttl);
    }
    return token;
  }

  private setupInterceptors() {
    this.axiosInstance.interceptors.request.use(async config => {
      const token = await this.getToken();
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${token}`;
      return config;
    });

    this.axiosInstance.interceptors.response.use(
      response => response,
      async error => {
        const initialRequest = error.config;
        if (error.response?.status === 401 && !initialRequest._retry) {
          initialRequest._retry = true;
          tokenCache.del(this.cacheKey);
          return this.axiosInstance(initialRequest);
        }
        return Promise.reject(error);
      }
    );
  }

  protected get axios(): AxiosInstance {
    return this.axiosInstance;
  }

  abstract call<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>>;
}
