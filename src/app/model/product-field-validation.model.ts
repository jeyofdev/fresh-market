export interface ProductFieldValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  step?: number;
  pattern?: string;
  messages: Record<string, string>;
  fallbackMessage?: string;
}
