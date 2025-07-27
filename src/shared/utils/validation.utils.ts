/**
 * Utilitários para validação
 */

import type { ValidationError, ApiError } from "../interfaces/common.interface";

export class ValidationUtils {
  /**
   * Valida se um email é válido
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Valida se uma URL é válida
   */
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Valida se uma string não está vazia ou apenas com espaços
   */
  static isNotEmpty(value: string | undefined | null): boolean {
    return Boolean(value && value.trim().length > 0);
  }

  /**
   * Valida o comprimento de uma string
   */
  static isValidLength(
    value: string,
    min: number = 0,
    max: number = Infinity
  ): boolean {
    if (!value) {
      return min === 0;
    }
    return value.length >= min && value.length <= max;
  }

  /**
   * Cria um erro de validação
   */
  static createValidationError(
    field: string,
    message: string,
    value?: any
  ): ValidationError {
    return { field, message, value };
  }

  /**
   * Cria um erro de API
   */
  static createApiError(
    code: string,
    message: string,
    details?: any
  ): ApiError {
    return { code, message, details };
  }

  /**
   * Valida um objeto contra um schema simples
   */
  static validateRequired(
    obj: Record<string, any>,
    requiredFields: string[]
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    for (const field of requiredFields) {
      if (
        !obj[field] ||
        (typeof obj[field] === "string" && !obj[field].trim())
      ) {
        errors.push(this.createValidationError(field, `${field} is required`));
      }
    }

    return errors;
  }
}
