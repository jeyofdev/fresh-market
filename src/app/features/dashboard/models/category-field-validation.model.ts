export interface CategoryFieldValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  messages: Record<string, string>;
  fallbackMessage?: string;
}
