/**
 * MFA Setup page — shows TOTP QR code URI and verifies the first code.
 * Route: /mfa/setup
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../lib/auth/authContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Shield, Loader2, CheckCircle } from 'lucide-react';

export function MFASetup() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [secret, setSecret] = useState('');
  const [totpUri, setTotpUri] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [setupLoading, setSetupLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const apiBase = (import.meta as any).env?.VITE_API_BASE_URL ?? 'http://localhost:8000';

  useEffect(() => {
    const setup = async () => {
      try {
        const res = await fetch(`${apiBase}/api/v1/auth/mfa/setup`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        const data = await res.json();
        setSecret(data.secret);
        setTotpUri(data.totp_uri);
      } catch {
        setError('Failed to initialize MFA setup.');
      } finally {
        setSetupLoading(false);
      }
    };
    if (token) setup();
  }, [token]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/v1/auth/mfa/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '', code }),
      });
      if (!res.ok) throw new Error('Invalid code');
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch {
      setError('Invalid or expired code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#10b981] to-[#3b82f6] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Set Up Two-Factor Authentication</h1>
          <p className="text-muted-foreground text-sm mt-1">Scan the QR code with Google Authenticator or Authy</p>
        </div>

        {setupLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
        ) : success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-[var(--color-success)] mx-auto mb-4" />
            <p className="font-semibold text-[var(--color-success)]">MFA enabled successfully!</p>
            <p className="text-sm text-muted-foreground mt-1">Redirecting to dashboard...</p>
          </div>
        ) : (
          <>
            {secret && (
              <div className="mb-6 p-4 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">Manual entry key:</p>
                <code className="text-sm font-mono break-all">{secret}</code>
                {totpUri && (
                  <p className="text-xs text-muted-foreground mt-2 break-all">URI: {totpUri}</p>
                )}
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Enter 6-digit code from your authenticator app</Label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-2xl tracking-widest"
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
              )}

              <Button type="submit" className="w-full" disabled={loading || code.length !== 6}>
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...</> : 'Verify & Enable MFA'}
              </Button>
            </form>

            <Button variant="ghost" className="w-full mt-2" onClick={() => navigate('/')}>
              Skip for now
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
