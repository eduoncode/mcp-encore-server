/**
 * Utilitários para paginação
 */

import type {
  PaginationParams,
  PaginatedResponse,
} from "../interfaces/common.interface";

export class PaginationUtils {
  /**
   * Calcula o offset baseado na página e limite
   */
  static calculateOffset(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Calcula o total de páginas
   */
  static calculateTotalPages(total: number, limit: number): number {
    return Math.ceil(total / limit);
  }

  /**
   * Valida os parâmetros de paginação
   */
  static validatePaginationParams(params: PaginationParams): {
    page: number;
    limit: number;
    offset: number;
  } {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10)); // Max 100 items per page
    const offset = this.calculateOffset(page, limit);

    return { page, limit, offset };
  }

  /**
   * Cria uma resposta paginada
   */
  static createPaginatedResponse<T>(
    data: T[],
    total: number,
    page: number,
    limit: number
  ): PaginatedResponse<T> {
    const totalPages = this.calculateTotalPages(total, limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }
}
