/**
 * Utilitários para formatação
 */

export class FormatUtils {
  /**
   * Formata uma data para ISO string
   */
  static formatDate(date: Date | string): string {
    return new Date(date).toISOString();
  }

  /**
   * Formata um timestamp Unix para Date
   */
  static formatUnixTimestamp(timestamp: number): Date {
    return new Date(timestamp * 1000);
  }

  /**
   * Remove espaços extras e normaliza strings
   */
  static normalizeString(str: string): string {
    return str.trim().replace(/\s+/g, " ");
  }

  /**
   * Converte string para kebab-case
   */
  static toKebabCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, "$1-$2")
      .replace(/\s+/g, "-")
      .toLowerCase();
  }

  /**
   * Converte string para camelCase
   */
  static toCamelCase(str: string): string {
    return str
      .replace(/[-_\s]+(.)?/g, (_, char) => (char ? char.toUpperCase() : ""))
      .replace(/^(.)/, char => char.toLowerCase());
  }

  /**
   * Converte string para PascalCase
   */
  static toPascalCase(str: string): string {
    const camelCase = this.toCamelCase(str);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  }

  /**
   * Trunca uma string para um tamanho máximo
   */
  static truncate(
    str: string,
    maxLength: number,
    suffix: string = "..."
  ): string {
    if (str.length <= maxLength) {
      return str;
    }
    return str.substring(0, maxLength - suffix.length) + suffix;
  }

  /**
   * Formata bytes para string legível
   */
  static formatBytes(bytes: number): string {
    if (bytes === 0) {
      return "0 Bytes";
    }

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }
}
