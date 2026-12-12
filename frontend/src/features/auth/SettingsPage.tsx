import { useState, type FormEvent } from 'react';
import { updateProfile } from 'firebase/auth';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../lib/api-client';
import { isValidOtp, isValidPhone, validatePasswordStrength } from '../../lib/validation';
import { useAuth } from './AuthContext';

export function SettingsPage() {
  const { user, hasPasswordProvider, sendVerificationEmail, addPassword, changePassword, logout } =
    useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setStatus(null);

    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile(user, { displayName: displayName.trim() });
      setStatus('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendEmailVerification = async () => {
    setError(null);
    setStatus(null);
    try {
      await sendVerificationEmail();
      setStatus('Verification email sent. Check your inbox.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send verification email.');
    }
  };

  const handleSendPhoneOtp = async () => {
    setError(null);
    setStatus(null);
    if (!isValidPhone(countryCode, phone)) {
      setError(
        countryCode === '+91'
          ? 'Enter a valid 10-digit Indian phone number.'
          : 'Enter a valid phone number (7-12 digits).'
      );
      return;
    }
    const fullPhone = `${countryCode}${phone.trim()}`;
    try {
      await apiRequest('/auth/send-phone-otp', {
        method: 'POST',
        body: JSON.stringify({ phone: fullPhone }),
      });
      setGeneratedOtp('SENT');
      setStatus(`OTP sent for ${fullPhone}. Check your backend terminal.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    }
  };

  const handleVerifyPhoneOtp = async () => {
    setError(null);
    setStatus(null);
    if (!isValidOtp(otpInput)) {
      setError('OTP must be a 6-digit number.');
      return;
    }
    const fullPhone = `${countryCode}${phone.trim()}`;
    try {
      await apiRequest('/auth/verify-phone-otp', {
        method: 'POST',
        body: JSON.stringify({ phone: fullPhone, otp: otpInput.trim() }),
      });
      setPhoneVerified(true);
      setGeneratedOtp(null);
      setOtpInput('');
      setStatus('Phone number verified.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);

    if (hasPasswordProvider && !currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      setError(strengthError);
      return;
    }
    if (hasPasswordProvider && newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      if (hasPasswordProvider) {
        await changePassword(currentPassword, newPassword);
      } else {
        await addPassword(newPassword);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setStatus(hasPasswordProvider ? 'Password changed successfully.' : 'Password added successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Account Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your profile, verification status, and password.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}
      {status && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {status}
        </div>
      )}

      {/* Basic Info & Verification */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-lg font-semibold">Basic Information</h2>
            <p className="text-xs text-[var(--text-secondary)]">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={user?.emailVerified ? 'success' : 'error'}>
              {user?.emailVerified ? 'Email Verified' : 'Email Unverified'}
            </Badge>
            <Badge variant={phoneVerified ? 'success' : 'default'}>
              {phoneVerified ? 'Phone Verified' : 'Phone Unverified'}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Display Name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" isLoading={isSaving}>
              Save Profile
            </Button>
            {!user?.emailVerified && (
              <Button type="button" variant="secondary" onClick={handleSendEmailVerification}>
                Resend Verification Email
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="country-code"
                className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Code
              </label>
              <select
                id="country-code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                disabled={phoneVerified}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="+91">🇮🇳 +91</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+65">🇸🇬 +65</option>
              </select>
            </div>
            <div className="flex-1">
              <Input
                label="Phone Number"
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={phoneVerified}
              />
            </div>
            {!phoneVerified && (
              <Button type="button" variant="secondary" onClick={handleSendPhoneOtp}>
                Send OTP
              </Button>
            )}
          </div>

          {generatedOtp && !phoneVerified && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  label="Enter OTP"
                  type="text"
                  placeholder="6-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                />
              </div>
              <Button type="button" onClick={handleVerifyPhoneOtp}>
                Verify OTP
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Add / Change Password */}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">
          {hasPasswordProvider ? 'Change Password' : 'Add Password'}
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          {hasPasswordProvider && (
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          )}
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />
          <div className="flex items-center justify-between pt-2">
            <Button type="submit" isLoading={isChangingPassword}>
              {hasPasswordProvider ? 'Update Password' : 'Add Password'}
            </Button>
            <Button type="button" variant="danger" onClick={() => void logout()}>
              Sign out
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
