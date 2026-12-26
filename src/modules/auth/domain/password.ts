export interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  repeatPassword: string;
}

/** Same rules as the API, plus the repeated password only the form knows about. */
export function validatePasswordChange(f: PasswordForm): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.currentPassword) e.currentPassword = 'Isi kata sandi saat ini';
  if (f.newPassword.length < 8) e.newPassword = 'Kata sandi minimal 8 karakter';
  else if (f.newPassword.length > 72) e.newPassword = 'Kata sandi maksimal 72 karakter';
  else if (f.newPassword === f.currentPassword) e.newPassword = 'Kata sandi baru harus berbeda dari yang lama';
  if (!e.newPassword && f.repeatPassword !== f.newPassword) e.repeatPassword = 'Tidak sama dengan kata sandi baru';
  return e;
}
