import { AzureAuthenticatedAxios } from "./core/AzureAuthenticatedAxios";
import { AxiosRequestConfig, AxiosResponse } from "axios";
import log from "encore.dev/log";

const clientId =
  process.env.AZURE_CLIENT_ID ||
  (() => {
    log.debug("AZURE_CLIENT_ID is not defined in environment variables");
  });

export class AuthenticatedApiClient extends AzureAuthenticatedAxios {
  constructor() {
    super(`${clientId}/.default`);
  }

  async call<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      return await this.axios.request<T>(config);
    } catch (error) {
      log.error("Erro ao chamar API Autorizador", error);
      throw error;
    }
  }
}

// const client = new AuthenticatedApiClient();
// const keyApim = secret("KEY_APIM_AUTORIZADOR");
// const response = await client.call({
//   method: "GET",
//   url: `envAutorizador?idActivityBPM=activity123&login=john_doe`,
//   headers: {
//     "Ocp-Apim-Subscription-Key": keyApim() ?? "",
//   },
// });
// log.info(JSON.stringify(response.data, null, 2));
