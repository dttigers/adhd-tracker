import React, { useState } from 'react';
import {
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { supabase } from '../../services/supabase';

// ─── Props ────────────────────────────────────────────────────────────────────

interface EmailOtpFlowProps {
  onAuthenticated: () => void;
  onCancel: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Two-step Email OTP sign-in component.
 *
 * Step 1: User enters email address → sends OTP via Supabase signInWithOtp
 * Step 2: User enters 6-digit code  → verifies via Supabase verifyOtp
 *
 * On success: calls onAuthenticated()
 * On cancel:  calls onCancel()
 */
export function EmailOtpFlow({ onAuthenticated, onCancel }: EmailOtpFlowProps) {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Step 1: Send OTP ──────────────────────────────────────────────────────

  async function handleSendCode() {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        // No emailRedirectTo — triggers code flow, not magic link
      });
      if (otpError) {
        setError("Couldn't send code — check your email and try again.");
        return;
      }
      setStep('code');
    } catch {
      setError("Couldn't send code — check your email and try again.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────

  async function handleVerifyCode() {
    if (code.trim().length < 6) {
      setError('Please enter the 6-digit code from your email.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.trim(),
        type: 'email',
      });
      if (verifyError) {
        setError("That code didn't work — check and try again.");
        return;
      }
      onAuthenticated();
    } catch {
      setError("That code didn't work — check and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    setCode('');
    setError(null);
    await handleSendCode();
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Card>
      {step === 'email' ? (
        <>
          <AppText variant="heading" className="text-lg mb-1">
            Sign in to enable sync
          </AppText>
          <AppText variant="muted" className="mb-5 leading-relaxed">
            We'll send a one-time code to your email — no password needed.
          </AppText>

          <AppText variant="label" className="mb-2">
            Email address
          </AppText>
          <TextInput
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setError(null);
            }}
            placeholder="you@example.com"
            placeholderTextColor="#7A6A5A"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="send"
            onSubmitEditing={handleSendCode}
            editable={!loading}
            style={{
              backgroundColor: '#2A2219',
              color: '#F5EDD8',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 16,
              fontFamily: 'Nunito_400Regular',
              borderWidth: 1,
              borderColor: error ? '#B85C5C' : '#362D20',
              marginBottom: 8,
            }}
          />

          {error && (
            <AppText variant="caption" className="text-[#B85C5C] mb-3">
              {error}
            </AppText>
          )}

          <View className="flex-row gap-3 mt-3">
            <Button
              label="Cancel"
              variant="secondary"
              className="flex-1"
              onPress={onCancel}
              disabled={loading}
            />
            <Button
              label={loading ? 'Sending...' : 'Send code'}
              variant="primary"
              className="flex-1"
              onPress={handleSendCode}
              disabled={loading}
            />
          </View>

          {loading && (
            <ActivityIndicator
              color="#C8956C"
              size="small"
              style={{ marginTop: 12 }}
            />
          )}
        </>
      ) : (
        <>
          <AppText variant="heading" className="text-lg mb-1">
            Enter your code
          </AppText>
          <AppText variant="muted" className="mb-5 leading-relaxed">
            Check your email at{' '}
            <AppText variant="body" className="text-accent-primary">
              {email}
            </AppText>
          </AppText>

          <AppText variant="label" className="mb-2">
            6-digit code
          </AppText>
          <TextInput
            value={code}
            onChangeText={(t) => {
              setCode(t);
              setError(null);
            }}
            placeholder="000000"
            placeholderTextColor="#7A6A5A"
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
            returnKeyType="done"
            onSubmitEditing={handleVerifyCode}
            editable={!loading}
            style={{
              backgroundColor: '#2A2219',
              color: '#F5EDD8',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 24,
              fontFamily: 'Nunito_400Regular',
              letterSpacing: 8,
              textAlign: 'center',
              borderWidth: 1,
              borderColor: error ? '#B85C5C' : '#362D20',
              marginBottom: 8,
            }}
          />

          {error && (
            <AppText variant="caption" className="text-[#B85C5C] mb-3">
              {error}
            </AppText>
          )}

          <View className="flex-row gap-3 mt-3">
            <Button
              label="Cancel"
              variant="secondary"
              className="flex-1"
              onPress={onCancel}
              disabled={loading}
            />
            <Button
              label={loading ? 'Verifying...' : 'Verify'}
              variant="primary"
              className="flex-1"
              onPress={handleVerifyCode}
              disabled={loading}
            />
          </View>

          {loading && (
            <ActivityIndicator
              color="#C8956C"
              size="small"
              style={{ marginTop: 12 }}
            />
          )}

          {/* Resend code link */}
          <TouchableOpacity
            onPress={handleResendCode}
            disabled={loading}
            style={{ marginTop: 16, alignItems: 'center' }}
          >
            <AppText
              variant="caption"
              className="text-accent-primary"
            >
              Resend code
            </AppText>
          </TouchableOpacity>
        </>
      )}
    </Card>
  );
}
