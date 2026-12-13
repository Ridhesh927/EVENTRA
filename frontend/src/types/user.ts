export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  walletBalancePaise?: number;
  hasPassword?: boolean;
}
