import { AdminDocument } from '../models/admin.schema';

export interface AdminRefreshPrincipal {
  admin: AdminDocument;
  refreshToken: string;
  remember: boolean;
}
