import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppState } from '@/context/AppStateContext';
import { authService } from '@/services/authService';
import { signInWithFacebook, signInWithGoogle } from '@/services/oauthService';

function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F1E7] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-6 sm:p-7 shadow-xs space-y-5">
          <div className="space-y-1 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#2B2A27]">{title}</h1>
            <p className="text-xs sm:text-sm text-[#6B675E]">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-[#E5B8B3] bg-[#F9E7E5] px-3 py-2.5 text-xs text-[#8A261D]"
    >
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}

function SocialAuthSection({
  onAuthenticated,
}: {
  onAuthenticated: (user: {
    name: string;
    email: string;
    picture?: string;
    role: 'explorer' | 'admin';
    provider?: 'email' | 'google' | 'facebook';
  }) => void;
}) {
  const [activeProvider, setActiveProvider] = useState<'google' | 'facebook' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOAuth = async (provider: 'google' | 'facebook') => {
    setActiveProvider(provider);
    setErrorMsg(null);

    const oauthResult =
      provider === 'google' ? await signInWithGoogle() : await signInWithFacebook();

    if (!oauthResult.ok || !oauthResult.profile) {
      setActiveProvider(null);
      setErrorMsg(oauthResult.error ?? 'Sign-in could not be completed.');
      return;
    }

    const stored = await authService.socialSignIn(oauthResult.profile);
    setActiveProvider(null);

    if (!stored.ok || !stored.user) {
      setErrorMsg(stored.error ?? 'Could not save your session.');
      return;
    }

    onAuthenticated(stored.user);
  };

  return (
    <div className="space-y-2.5">
      {errorMsg && <ErrorBanner message={errorMsg} />}

      <button
        type="button"
        disabled={Boolean(activeProvider)}
        onClick={() => void handleOAuth('google')}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#DED5C2] bg-[#FFFDF8] px-4 text-sm font-medium text-[#2B2A27] transition-colors hover:bg-[#EFE9DC]/65 hover:border-[#C9BFA8] disabled:opacity-60 cursor-pointer"
      >
        {activeProvider === 'google' ? (
          <Loader2 className="h-4.5 w-4.5 animate-spin text-[#1F4D3A]" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
            <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4-3.11Z" />
            <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.11c.95-2.85 3.6-4.96 6.73-4.96Z" />
          </svg>
        )}
        Continue with Google
      </button>

      <button
        type="button"
        disabled={Boolean(activeProvider)}
        onClick={() => void handleOAuth('facebook')}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#DED5C2] bg-[#FFFDF8] px-4 text-sm font-medium text-[#2B2A27] transition-colors hover:bg-[#EFE9DC]/65 hover:border-[#C9BFA8] disabled:opacity-60 cursor-pointer"
      >
        {activeProvider === 'facebook' ? (
          <Loader2 className="h-4.5 w-4.5 animate-spin text-[#1F4D3A]" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
            <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.86v-8.39H7.08V12h3.04V9.36c0-3 1.79-4.66 4.53-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.39A12 12 0 0 0 24 12Z" />
          </svg>
        )}
        Continue with Facebook
      </button>

      <div className="flex items-center gap-3 pt-1">
        <div className="h-px flex-1 bg-[#DED5C2]" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#6B675E]">or</span>
        <div className="h-px flex-1 bg-[#DED5C2]" />
      </div>
    </div>
  );
}

function PasswordInput({
  show,
  onToggle,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { show: boolean; onToggle: () => void }) {
  return (
    <div className="relative">
      <Input type={show ? 'text' : 'password'} className="pr-10" {...props} />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B675E] hover:text-[#2B2A27] cursor-pointer"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInDemo } = useAppState();
  const [showPwd, setShowPwd] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signInSchema>>({ resolver: zodResolver(signInSchema) });

  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    setAuthError(null);
    const result = await authService.authenticateAccount({
      email: data.email,
      password: data.password,
    });
    if (!result.ok || !result.user) {
      setAuthError(result.error ?? 'Could not sign in. Please check your details.');
      return;
    }
    signInDemo(result.user);
    navigate(redirectTo, { replace: true });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to keep your saved dishes and taste profile in sync.">
      <SocialAuthSection
        onAuthenticated={(user) => {
          signInDemo(user);
          navigate(redirectTo, { replace: true });
        }}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {authError && <ErrorBanner message={authError} />}

        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span>Email</span>
          <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="text-[11px] text-[#9E2F2F]">{errors.email.message}</span>}
        </label>

        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span className="flex justify-between">
            <span>Password</span>
            <Link to="/auth/forgot-password" className="text-[#1F4D3A] hover:underline">Forgot password?</Link>
          </span>
          <PasswordInput
            show={showPwd}
            onToggle={() => setShowPwd((s) => !s)}
            autoComplete="current-password"
            placeholder="••••••••"
            {...register('password')}
          />
          {errors.password && <span className="text-[11px] text-[#9E2F2F]">{errors.password.message}</span>}
        </label>

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
      <p className="text-center text-xs text-[#6B675E]">
        New to FoodUnfold?{' '}
        <Link to="/auth/sign-up" className="font-semibold text-[#1F4D3A] hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function SignUpPage() {
  const navigate = useNavigate();
  const { signInDemo } = useAppState();
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signUpSchema>>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setAuthError(null);
    const result = await authService.registerAccount({
      name: data.name,
      email: data.email,
      password: data.password,
    });
    if (!result.ok || !result.user) {
      setAuthError(result.error ?? 'Could not create account. Please try again.');
      return;
    }
    signInDemo(result.user);
    navigate('/for-you', { replace: true });
  };

  return (
    <AuthLayout title="Create your profile" subtitle="Personalise your food discovery journey across regional cuisines.">
      <SocialAuthSection
        onAuthenticated={(user) => {
          signInDemo(user);
          navigate('/for-you', { replace: true });
        }}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
        {authError && <ErrorBanner message={authError} />}

        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span>Full name</span>
          <Input autoComplete="name" placeholder="Kavya Subramanian" {...register('name')} />
          {errors.name && <span className="text-[11px] text-[#9E2F2F]">{errors.name.message}</span>}
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span>Email</span>
          <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="text-[11px] text-[#9E2F2F]">{errors.email.message}</span>}
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span>Password</span>
          <PasswordInput
            show={showPwd}
            onToggle={() => setShowPwd((s) => !s)}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...register('password')}
          />
          {errors.password && <span className="text-[11px] text-[#9E2F2F]">{errors.password.message}</span>}
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
          <span>Confirm password</span>
          <PasswordInput
            show={showConfirmPwd}
            onToggle={() => setShowConfirmPwd((s) => !s)}
            autoComplete="new-password"
            placeholder="Repeat password"
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && <span className="text-[11px] text-[#9E2F2F]">{errors.confirmPassword.message}</span>}
        </label>
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="text-center text-xs text-[#6B675E]">
        Already have an account?{' '}
        <Link to="/auth/sign-in" className="font-semibold text-[#1F4D3A] hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export function ForgotPasswordPage() {
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (data: z.infer<typeof forgotSchema>) => {
    setErrorMsg(null);
    const exists = await authService.accountExists(data.email);
    if (!exists) {
      setErrorMsg('No account found for this email address.');
      return;
    }
    setSentEmail(data.email);
  };

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email to reset your password.">
      {sentEmail ? (
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0EC] text-[#1F4D3A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-[#2B2A27]">
            Account verified for <strong>{sentEmail}</strong>. Continue below to set a new password.
          </p>
          <Button asChild className="w-full">
            <Link to={`/auth/reset-password?email=${encodeURIComponent(sentEmail)}`}>
              Continue to reset password
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {errorMsg && <ErrorBanner message={errorMsg} />}

          <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
            <span>Email</span>
            <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <span className="text-[11px] text-[#9E2F2F]">{errors.email.message}</span>}
          </label>
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Checking...' : 'Continue'}
          </Button>
        </form>
      )}
      <p className="text-center text-xs text-[#6B675E]">
        <Link to="/auth/sign-in" className="font-semibold text-[#1F4D3A] hover:underline">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}

const resetSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const initialEmail = params.get('email') ?? '';
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: initialEmail },
  });

  const onSubmit = async (data: z.infer<typeof resetSchema>) => {
    setErrorMsg(null);
    const result = await authService.resetPassword(data.email, data.password);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not update password.');
      return;
    }
    setDone(true);
  };

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your account.">
      {done ? (
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0EC] text-[#1F4D3A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-[#2B2A27]">Password updated successfully. You can sign in now.</p>
          <Button asChild className="w-full">
            <Link to="/auth/sign-in">Sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {errorMsg && <ErrorBanner message={errorMsg} />}

          <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
            <span>Email</span>
            <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <span className="text-[11px] text-[#9E2F2F]">{errors.email.message}</span>}
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
            <span>New password</span>
            <PasswordInput
              show={showPwd}
              onToggle={() => setShowPwd((s) => !s)}
              autoComplete="new-password"
              {...register('password')}
            />
            {errors.password && <span className="text-[11px] text-[#9E2F2F]">{errors.password.message}</span>}
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
            <span>Confirm new password</span>
            <PasswordInput
              show={showConfirmPwd}
              onToggle={() => setShowConfirmPwd((s) => !s)}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && <span className="text-[11px] text-[#9E2F2F]">{errors.confirmPassword.message}</span>}
          </label>
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Updating...' : 'Update password'}
          </Button>
        </form>
      )}
      <p className="text-center text-xs text-[#6B675E]">
        <Link to="/auth/sign-in" className="font-semibold text-[#1F4D3A] hover:underline">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}
