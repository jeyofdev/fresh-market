import { RelatedProductBadgeVariant } from '@shared/types/type';

export interface RelatedProductBadge {
  text: string;
  classes: string;
  componentId: string;
  variant: RelatedProductBadgeVariant;
}
