import "dotenv/config";
import log from "encore.dev/log";
import NodeCache from "node-cache";
import { ClientSecretCredential, TokenCredential } from "@azure/identity";
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

const tenantId =
  process.env.AZURE_TENANT_ID ||
  (log.debug("AZURE_TENANT_ID is not defined in environment variables"), "");

const clientId =
  process.env.AZURE_CLIENT_ID ||
  (log.debug("AZURE_CLIENT_ID is not defined in environment variables"), "");

const clientSecret =
  process.env.AZURE_CLIENT_SECRET ||
  (log.debug("AZURE_CLIENT_SECRET is not defined in environment variables"),
  "");

const tokenCache = new NodeCache({ stdTTL: 300, checkperiod: 60 }); // 5 minutos padrão

export abstract class AzureAuthenticatedAxios {
  private readonly credential: TokenCredential;
  private readonly scope: string;
  private readonly axiosInstance: AxiosInstance;
  private readonly cacheKey: string;

  constructor(scope: string, axiosConfig?: AxiosRequestConfig) {
    this.credential = new ClientSecretCredential(
      tenantId ?? "",
      clientId ?? "",
      clientSecret ?? ""
    );
    this.scope = scope;
    this.cacheKey = `azure_token_${scope}`;
    this.axiosInstance = axios.create(axiosConfig);
    this.setupInterceptors();
  }

  private async getToken(): Promise<string> {
    let token: string | undefined = tokenCache.get<string>(this.cacheKey);
    if (!token) {
      const result = await this.credential.getToken(this.scope);
      if (!result || !result.token) {
        throw new Error("Falha ao obter token Azure");
      }
      token = result.token;
      const ttl: number = result.expiresOnTimestamp
        ? Math.max(
            1,
            Math.floor((result.expiresOnTimestamp - Date.now()) / 1000) - 60
          )
        : 240;
      tokenCache.set(this.cacheKey, token, ttl);
    }
    return token;
  }

  private setupInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await this.getToken();
        config.headers = config.headers || {};
        (config.headers as Record<string, string>)["Authorization"] =
          `Bearer ${token}`;
        return config;
      }
    );

    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: unknown) => {
        if (axios.isAxiosError(error) && error.config) {
          const initialRequest = error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
          };
          if (error.response?.status === 401 && !initialRequest._retry) {
            initialRequest._retry = true;
            tokenCache.del(this.cacheKey);
            return this.axiosInstance(initialRequest);
          }
        }
        return Promise.reject(error);
      }
    );
  }

  protected get axios(): AxiosInstance {
    return this.axiosInstance;
  }

  abstract call<T = unknown>(
    config: AxiosRequestConfig
  ): Promise<AxiosResponse<T>>;
}
