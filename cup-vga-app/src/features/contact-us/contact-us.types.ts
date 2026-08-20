export type ContactType = 'email' | 'phone' | 'whatsapp';

export interface ContactItem {
  id: string;
  type: ContactType;
  label: string;
  value: string;
}

export interface ContactUsInfo {
  items: ContactItem[];
}
