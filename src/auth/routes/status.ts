import { api } from "encore.dev/api";
import log from "encore.dev/log";

interface AuthStatusResponse {
  status: string;
  service: string;
  timestamp: Date;
}

export const getStatus = api(
  {
    expose: true,
    method: "GET",
    path: "/auth/status",
  },
  async (): Promise<AuthStatusResponse> => {
    log.info("Requisição recebida no serviço Auth");

    try {
      const status = true;
      return {
        status: status ? "online" : "offline",
        service: "Auth Service",
        timestamp: new Date(),
      };
    } catch (error) {
      log.error("Erro ao obter status da autenticação:", error);
      throw new Error("Erro ao obter status da autenticação");
    }
  }
);
