import { AdminTokenType } from '../enums';

export interface AdminAccessJwtPayload {
  sub: string;
  type: AdminTokenType.ACCESS;
}

export interface AdminRefreshJwtPayload {
  sub: string;
  type: AdminTokenType.REFRESH;
  remember: boolean;
}
