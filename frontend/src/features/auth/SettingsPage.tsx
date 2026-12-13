import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../lib/api-client';
import { openRazorpayCheckout } from '../../lib/razorpay';
import { isValidOtp, isValidPhone, validatePasswordStrength } from '../../lib/validation';
import { useAuth } from './AuthContext';

export function SettingsPage() {
  const { user, token, updateName, setPassword, resetPassword, topUpWallet, logout } = useAuth();
  const [displayName, setDisplayName] = useState(user?.name ?? '');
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
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [refillAmount, setRefillAmount] = useState('500');
  const [isRefilling, setIsRefilling] = useState(false);

  const hasPassword = Boolean(user?.hasPassword);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setIsSaving(true);
    try {
      await updateName(displayName.trim());
      setStatus('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendPhoneOtp = async (e: FormEvent) => {
    e.preventDefault();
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

  const handleRefillWallet = async (amountInr: number) => {
    setError(null);
    setStatus(null);
    const amountPaise = Math.round(amountInr * 100);
    if (amountPaise < 100) {
      setError('Minimum refill amount is ₹1.');
      return;
    }
    setIsRefilling(true);
    try {
      const { order } = await apiRequest<{ order: { id: string; amount: number } }>(
        '/auth/wallet/order',
        {
          method: 'POST',
          token,
          body: JSON.stringify({ amountPaise }),
        }
      );
      await openRazorpayCheckout({
        amount: order.amount,
        order_id: order.id,
        name: 'EVENTRA Wallet',
        description: `Add ₹${amountInr} to EVENTRA Wallet`,
        prefill: { name: user?.name ?? undefined, email: user?.email ?? undefined },
        handler: async (paymentRes) => {
          try {
            await topUpWallet({
              amountPaise,
              orderId: paymentRes.razorpay_order_id,
              paymentId: paymentRes.razorpay_payment_id,
              signature: paymentRes.razorpay_signature,
            });
            setStatus(`Added ₹${amountInr} to your wallet.`);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to credit wallet.');
          } finally {
            setIsRefilling(false);
          }
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start Razorpay checkout.');
      setIsRefilling(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);

    if (hasPassword && !currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      setError(strengthError);
      return;
    }
    if (hasPassword && newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await setPassword(newPassword, hasPassword ? currentPassword : undefined);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setStatus(hasPassword ? 'Password changed successfully.' : 'Password added successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Account Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your profile, phone verification, and password.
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

      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-lg font-semibold">{user?.name}</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {user?.email} • Role: {user?.role}
            </p>
          </div>
          <Badge variant={phoneVerified ? 'success' : 'default'}>
            {phoneVerified ? 'Phone Verified' : 'Phone Unverified'}
          </Badge>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Display Name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isSaving}>
            Save Profile
          </Button>
        </form>

        <form onSubmit={handleSendPhoneOtp} className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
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
              <Button type="submit" variant="secondary">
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
        </form>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Wallet &amp; Refill</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Use your wallet balance for instant ticket bookings.
            </p>
          </div>
          <span className="text-lg font-bold text-[var(--status-success)]">
            ₹{((user?.walletBalancePaise ?? 0) / 100).toFixed(2)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[500, 1000, 2000].map((amt) => (
            <Button
              key={amt}
              type="button"
              variant="secondary"
              disabled={isRefilling}
              onClick={() => void handleRefillWallet(amt)}
            >
              + ₹{amt}
            </Button>
          ))}
        </div>

        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              label="Custom Amount (INR)"
              type="number"
              min={1}
              value={refillAmount}
              onChange={(e) => setRefillAmount(e.target.value)}
            />
          </div>
          <Button
            type="button"
            isLoading={isRefilling}
            onClick={() => void handleRefillWallet(Number(refillAmount))}
          >
            Refill with Razorpay
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">
          {hasPassword ? 'Change Password' : 'Add Password'}
        </h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {hasPassword && (
            <div className="space-y-1.5">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    if (!user?.email) return;
                    setError(null);
                    setStatus(null);
                    try {
                      await resetPassword(user.email);
                      setStatus(`Password reset email sent to ${user.email}.`);
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : 'Could not send reset email.'
                      );
                    }
                  }}
                  className="text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            </div>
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
            <Button type="submit" isLoading={isUpdatingPassword}>
              {hasPassword ? 'Update Password' : 'Add Password'}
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
