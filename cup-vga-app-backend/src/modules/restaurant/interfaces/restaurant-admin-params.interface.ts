import { RestaurantApprovalStatus, RestaurantStatus } from '../enums';

export interface RestaurantAdminListParams {
  page: number;
  limit: number;
  search?: string;
  approvalStatus?: RestaurantApprovalStatus;
  status?: RestaurantStatus;
  categoryId?: string;
}
