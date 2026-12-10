import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, X } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n';
import { VALIDATION_LIMITS } from '../types';

type AuthMode = 'signin' | 'signup' | 'reset';

interface AuthModalProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (name: string, email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  signingIn: boolean;
}

export function AuthModal({
  lang,
  open,
  onClose,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  onGoogleSignIn,
  signingIn,
}: AuthModalProps) {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setInfoMsg(null);
    }
  }, [open]);

  if (!open) return null;

  const isBusy = submitting || signingIn;

  const mapAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code || '')
        : '';
    if (code.includes('invalid-email')) return t.authModal.errors.invalidEmail;
    if (
      code.includes('invalid-credential') ||
      code.includes('wrong-password') ||
      code.includes('user-not-found')
    ) {
      return t.authModal.errors.invalidCredentials;
    }
    if (code.includes('email-already-in-use')) return t.authModal.errors.emailInUse;
    if (code.includes('weak-password')) return t.authModal.errors.weakPassword;
    if (code.includes('too-many-requests')) return t.authModal.errors.tooManyRequests;
    if (code.includes('operation-not-allowed')) return t.authModal.errors.providerDisabled;
    if (code.includes('popup-closed-by-user')) return t.hero.popupClosedError;
    return t.authModal.errors.generic;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(t.authModal.errors.invalidEmail);
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await onPasswordReset(trimmedEmail);
        setInfoMsg(t.authModal.resetSentSuccess);
      } catch (err) {
        setError(mapAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError(t.authModal.errors.weakPassword);
      return;
    }

    if (mode === 'signup') {
      const trimmedName = fullName.trim().slice(0, VALIDATION_LIMITS.NAME_MAX);
      if (trimmedName.length < 2) {
        setError(t.authModal.errors.missingName);
        return;
      }
      setSubmitting(true);
      try {
        await onEmailSignUp(trimmedName, trimmedEmail, password);
        onClose();
      } catch (err) {
        setError(mapAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      await onEmailSignIn(trimmedEmail, password);
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setError(null);
    setInfoMsg(null);
    try {
      await onGoogleSignIn();
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    }
  };

  const headingTitle =
    mode === 'signup'
      ? t.authModal.titleSignUp
      : mode === 'reset'
        ? t.authModal.titleReset
        : t.authModal.titleSignIn;

  return (
    <div
      dir={t.dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E5D7B8] rounded-xl overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E5D7B8] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#18181B]">{headingTitle}</h2>
            <p className="text-xs text-[#57534E] mt-0.5">{t.authModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label={t.authModal.closeAria}
            className="p-2 text-[#57534E] hover:text-[#991B1B] rounded-lg hover:bg-[#FBF6EA] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {mode !== 'reset' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF6EA] border border-[#E5D7B8] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfoMsg(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#991B1B] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {t.authModal.tabSignIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setInfoMsg(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#991B1B] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {t.authModal.tabSignUp}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1">
                  {t.authModal.fullNameLabel}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-[#B45309] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.NAME_MAX}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.authModal.fullNamePlaceholder}
                    className="w-full ps-9 pe-3 py-2.5 bg-white border border-[#E5D7B8] rounded-lg text-sm text-[#18181B] focus:outline-none focus:border-[#991B1B]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-1">
                {t.authModal.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#B45309] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="email"
                  dir="ltr"
                  required
                  autoComplete="email"
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.authModal.emailPlaceholder}
                  className="w-full ps-9 pe-3 py-2.5 bg-white border border-[#E5D7B8] rounded-lg text-sm text-[#18181B] focus:outline-none focus:border-[#991B1B]"
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#57534E]">
                    {t.authModal.passwordLabel}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError(null);
                        setInfoMsg(null);
                      }}
                      className="text-xs font-semibold text-[#B45309] hover:text-[#991B1B] hover:underline cursor-pointer"
                    >
                      {t.authModal.forgotPasswordBtn}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#B45309] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.authModal.passwordPlaceholder}
                    className="w-full ps-9 pe-10 py-2.5 bg-white border border-[#E5D7B8] rounded-lg text-sm text-[#18181B] focus:outline-none focus:border-[#991B1B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={t.authModal.passwordLabel}
                    className="absolute top-1/2 -translate-y-1/2 end-3 text-[#78716C] hover:text-[#18181B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2.5 leading-relaxed">
                {error}
              </p>
            )}

            {infoMsg && (
              <p className="text-xs text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-3 py-2.5 leading-relaxed">
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full py-2.5 px-4 bg-[#991B1B] text-white text-sm font-semibold rounded-lg border border-[#C99728]/50 hover:bg-[#7F1D1D] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isBusy
                ? t.authModal.submitting
                : mode === 'signup'
                  ? t.authModal.submitSignUp
                  : mode === 'reset'
                    ? t.authModal.submitReset
                    : t.authModal.submitSignIn}
            </button>

            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfoMsg(null);
                }}
                className="w-full py-2 text-xs font-semibold text-[#57534E] hover:text-[#991B1B] cursor-pointer"
              >
                {t.authModal.backToSignInBtn}
              </button>
            )}
          </form>

          {mode !== 'reset' && (
            <>
              <div className="relative flex items-center justify-center">
                <span className="w-full border-t border-[#E5D7B8]" />
                <span className="px-3 bg-[#FAF8F5] text-xs text-[#78716C] whitespace-nowrap shrink-0">
                  {t.authModal.orContinueWith}
                </span>
                <span className="w-full border-t border-[#E5D7B8]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isBusy}
                className="w-full py-2.5 px-4 bg-white border border-[#E5D7B8] text-[#18181B] text-sm font-semibold rounded-lg hover:bg-[#FBF6EA] transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{t.authModal.googleBtn}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
