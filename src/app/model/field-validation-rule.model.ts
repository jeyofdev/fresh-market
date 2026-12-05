export interface FieldValidationRule {
  messages: Record<string, string>;
  fallbackMessage?: string;
}
