import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import BrandLogo from '@/components/BrandLogo';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AuthConfirm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'needs-login'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [destination, setDestination] = useState('/onboarding');
  const goToLogin = () => navigate('/login', { replace: true, state: { from: '/onboarding' } });

  useEffect(() => {
    let cancelled = false;
    let redirectTimer: ReturnType<typeof setTimeout> | undefined;
    let pollingTimer: ReturnType<typeof setTimeout> | undefined;
    let wakePolling: (() => void) | undefined;
    setStatus('loading');
    setErrorMessage('');
    const requireLogin = () => {
      setStatus('needs-login');
      redirectTimer = setTimeout(() => {
        if (!cancelled) navigate('/login', { replace: true, state: { from: '/onboarding' } });
      }, 2000);
    };
    const checkConfirmation = async () => {
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'));
        const errorCode = searchParams.get('error_code') || hashParams.get('error_code');
        const errorDescription = searchParams.get('error_description') || hashParams.get('error_description');
        if (errorCode || errorDescription) {
          setErrorMessage(errorDescription?.replace(/\+/g, ' ') || 'Lien invalide ou expiré.');
          setStatus('error');
          return;
        }

        let session = null;
        for (let i = 0; i < 20; i++) {
          const { data, error } = await supabase.auth.getSession();
          if (cancelled) return;
          if (error) throw error;
          if (data.session?.user) {
            session = data.session;
            break;
          }
          await new Promise<void>(resolve => {
            wakePolling = resolve;
            pollingTimer = setTimeout(resolve, 500);
          });
          wakePolling = undefined;
          if (cancelled) return;
        }
        if (!session?.user) {
          requireLogin();
          return;
        }

        // Le stockage de session ne prouve pas la confirmation : relire Auth.
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (cancelled) return;
        if (authError) throw authError;
        if (authData.user?.id !== session.user.id || !authData.user.email_confirmed_at) {
          requireLogin();
          return;
        }
        const { data: profile, error: profileError } = await supabase.rpc('get_onboarding_state', {
          _user_id: authData.user.id,
        }) as any;
        if (cancelled) return;
        if (profileError) throw profileError;
        if (!profile || typeof profile.onboarding_completed !== 'boolean') throw new Error('ONBOARDING_UNAVAILABLE');
        const next = profile.onboarding_completed ? '/feed' : '/onboarding';
        setDestination(next);
        setStatus('success');
        redirectTimer = setTimeout(() => { if (!cancelled) navigate(next, { replace: true }); }, 2000);
      } catch {
        if (cancelled) return;
        setErrorMessage('La confirmation ne peut pas être vérifiée pour le moment. Réessayez sans recommencer votre inscription.');
        setStatus('error');
      }
    };
    void checkConfirmation();
    return () => {
      cancelled = true;
      clearTimeout(redirectTimer);
      clearTimeout(pollingTimer);
      wakePolling?.();
    };
  }, [navigate, searchParams, retryAttempt]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <BrandLogo className="h-12 w-auto mb-8" />

      <div className="pulse-card p-8 max-w-sm w-full text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h1 className="text-xl font-bold mb-2">Vérification en cours…</h1>
            <p className="text-sm text-muted-foreground">Nous vérifions la confirmation de votre adresse e-mail.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold mb-2">E-mail confirmé ✅</h1>
            <p className="text-sm text-muted-foreground mb-4">Votre adresse e-mail est confirmée. Redirection en cours…</p>
            <Button onClick={() => navigate(destination, { replace: true })} variant="outline" size="sm">
              Continuer
            </Button>
          </>
        )}

        {status === 'needs-login' && (
          <>
            <AlertCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="text-xl font-bold mb-2">Connexion nécessaire</h1>
            <p className="text-sm text-muted-foreground mb-4">Ce navigateur n'a pas permis de vérifier la confirmation. Connectez-vous pour reprendre votre inscription.</p>
            <Button onClick={goToLogin} variant="outline" size="sm">Se connecter</Button>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h1 className="text-xl font-bold mb-2">Vérification interrompue</h1>
            <p className="text-sm text-muted-foreground mb-4">
              {errorMessage || 'Le lien est peut-être expiré. Veuillez réessayer.'}
            </p>
            <div className="space-y-2">
              <Button onClick={() => setRetryAttempt(attempt => attempt + 1)} size="sm" className="w-full">Réessayer</Button>
              <Button onClick={goToLogin} variant="outline" size="sm" className="w-full">
                Retour à la connexion
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
