import { IdentifierDto } from '../dto';
import { OtpPurpose } from '../enums';

export function extractIdentifier(dto: IdentifierDto): string {
  return dto.email ?? dto.phoneNo!;
}

export function buildOtpKey(identifier: string, purpose: OtpPurpose): string {
  return `${purpose}:${identifier}`;
}
