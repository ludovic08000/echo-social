import { useState, useRef, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Sparkles, Check, Zap, ArrowRight, Users, Phone, Upload, FileText, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import BrandLogo from '@/components/BrandLogo';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { useSendFriendRequest } from '@/hooks/useFriendships';
import { UserAvatar } from '@/components/UserAvatar';
import { MatchedContact } from '@/hooks/useContactSync';
import { ScrollArea } from '@/components/ui/scroll-area';
import { loadSignupDataRaw, loadSignupData, clearSignupData, hasSignupData, type StoredSignupData } from '@/lib/signupIntegrity';

import { MIN_ONBOARDING_INTERESTS, parseOnboardingPreferences, type OnboardingPreferences } from '@/lib/onboardingPreferences';
import { advanceOnboardingTo, finalizeSignupContact, persistOnboardingPreferences, resumeOnboarding } from '@/lib/onboardingProgress';

type SignupData = StoredSignupData;

const INTERESTS = [
  { value: 'gaming', label: 'Gaming', emoji: '🎮', color: 'border-purple-500/40 bg-purple-500/10 text-purple-300' },
  { value: 'music', label: 'Musique', emoji: '🎵', color: 'border-pink-500/40 bg-pink-500/10 text-pink-300' },
  { value: 'sport', label: 'Sport', emoji: '⚽', color: 'border-green-500/40 bg-green-500/10 text-green-300' },
  { value: 'news', label: 'Actualités', emoji: '📰', color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
  { value: 'education', label: 'Éducation', emoji: '📚', color: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300' },
  { value: 'science', label: 'Science', emoji: '🔬', color: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300' },
  { value: 'wellbeing', label: 'Bien-être', emoji: '🌿', color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  { value: 'cooking', label: 'Cuisine', emoji: '🍳', color: 'border-orange-500/40 bg-orange-500/10 text-orange-300' },
  { value: 'tech', label: 'Tech', emoji: '💻', color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300' },
  { value: 'art', label: 'Art & Créativité', emoji: '🎨', color: 'border-rose-500/40 bg-rose-500/10 text-rose-300' },
  { value: 'lifestyle', label: 'Lifestyle', emoji: '✨', color: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  { value: 'comedy', label: 'Humour', emoji: '😂', color: 'border-lime-500/40 bg-lime-500/10 text-lime-300' },
  { value: 'travel', label: 'Voyage', emoji: '✈️', color: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
];

const MIN_INTERESTS = MIN_ONBOARDING_INTERESTS;
const AI_NAME_SUGGESTIONS = ['Zeus', 'Nova', 'Atlas', 'Luna', 'Aria', 'Echo', 'Orion', 'Pixel'];

export default function Onboarding() {
  const { user } = useAuth();
  // Chaque compte possède un état de formulaire et des traitements distincts.
  return <OnboardingFlow key={user?.id ?? 'pending-signup'} />;
}

function OnboardingFlow() {
  const navigate = useNavigate();
  const { user, signUp, loading: authLoading } = useAuth();
  const [step, setStep] = useState<'interests' | 'ai-name' | 'creating' | 'find-friends'>('interests');
  const [selected, setSelected] = useState<string[]>([]);
  const [aiName, setAiName] = useState('Zeus');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupData, setSignupData] = useState<SignupData | null>(null);
  const [accountCreated, setAccountCreated] = useState(false);
  const [signupAttempted, setSignupAttempted] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [resumeError, setResumeError] = useState(false);
  const [resumeAttempt, setResumeAttempt] = useState(0);
  const creationInFlight = useRef(false);
  const alive = useRef(true);
  const [contactConflict, setContactConflict] = useState(false);
  const [replacementPhone, setReplacementPhone] = useState('');
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const userId = user?.id;
  const signupPreferencesKey = JSON.stringify(parseOnboardingPreferences(user?.user_metadata?.onboarding_preferences));
  const [passwordForSignup, setPasswordForSignup] = useState<string>('');
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);

  // Find friends state
  const sendRequest = useSendFriendRequest();
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  const [contactResults, setContactResults] = useState<MatchedContact[]>([]);
  const [searchingContacts, setSearchingContacts] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isNative = Capacitor.isNativePlatform();
  const isIOS = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  const hasPickerAPI = typeof navigator !== 'undefined' && !isIOS && 'contacts' in navigator && 'ContactsManager' in window;

  useEffect(() => {
    if (creationInFlight.current) return;
    let cancelled = false;
    setResumeError(false);
    if (!userId) {
      setSignupData(loadSignupDataRaw());
      setIsHydrating(false);
      return;
    }

    setIsHydrating(true);
    setSignupData(null);
    const draft = loadSignupDataRaw();
    if (draft?.email.trim().toLowerCase() === user?.email?.trim().toLowerCase()) clearSignupData();
    void resumeOnboarding(userId, JSON.parse(signupPreferencesKey))
      .then(({ state, preferences, contactConflict: conflict }) => {
        if (cancelled) return;
        if (state.onboarding_completed) {
          navigate('/feed', { replace: true });
          return;
        }
        setContactConflict(!!conflict);
        setSelected(preferences?.interests ?? []);
        setAiName(preferences?.aiName ?? 'Zeus');
        setStep(state.onboarding_step >= 2 ? 'find-friends' : state.onboarding_step >= 1 ? 'ai-name' : 'interests');
      })
      .catch(() => { if (!cancelled) setResumeError(true); })
      .finally(() => { if (!cancelled) setIsHydrating(false); });
    return () => { cancelled = true; };
  }, [userId, user?.email, signupPreferencesKey, navigate, resumeAttempt]);

  function normalizePhone(phone: string): string {
    let clean = phone.replace(/[\s\-().]/g, '');
    if (clean.startsWith('0') && clean.length === 10) clean = '+33' + clean.slice(1);
    if (!clean.startsWith('+')) clean = '+' + clean;
    return clean;
  }

  const searchPhones = async (phones: string[]) => {
    if (!alive.current || !user || phones.length === 0) return;
    setSearchingContacts(true);
    try {
      const normalized = phones.map(normalizePhone);
      const { data, error } = await supabase.rpc('match_contacts_by_phone', {
        p_phone_numbers: normalized,
      });
      if (!alive.current) return;
      if (error) throw error;
      const results: MatchedContact[] = (data || []).map((m: any) => ({
        user_id: m.user_id, name: m.name, avatar_url: m.avatar_url,
        phone_number: m.phone_number, is_friend: m.is_friend, contact_name: m.name,
      }));
      setContactResults(results);
      if (results.length === 0) toast({ title: 'Aucun contact trouvé sur Forsure' });
      else toast({ title: `${results.length} contact(s) trouvé(s) !` });
    } catch {
      toast({ title: 'Erreur', variant: 'destructive' });
    } finally {
      setSearchingContacts(false);
    }
  };

  const handlePickContacts = async () => {
    try {
      const contacts = await (navigator as any).contacts.select(['tel'], { multiple: true });
      const phones: string[] = [];
      for (const c of contacts) {
        for (const tel of (c.tel || [])) {
          const clean = tel.replace(/[\s\-().]/g, '');
          if (clean.length >= 6) phones.push(clean);
        }
      }
      if (phones.length > 0) await searchPhones(phones);
    } catch {}
  };

  const handleNativeContacts = async () => {
    try {
      const { Contacts } = await import('@capacitor-community/contacts');
      const perm = await Contacts.requestPermissions();
      if (perm.contacts !== 'granted') {
        toast({ title: 'Accès refusé', description: 'Autorisez l\'accès aux contacts dans les réglages', variant: 'destructive' });
        return;
      }
      const result = await Contacts.getContacts({ projection: { phones: true, name: true } });
      const phones: string[] = [];
      (result.contacts || []).forEach((c: any) => {
        (c.phones || []).forEach((p: any) => {
          if (p.number) phones.push(p.number);
        });
      });
      if (phones.length > 0) await searchPhones(phones);
      else toast({ title: 'Aucun numéro trouvé dans vos contacts' });
    } catch {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };

  const handleVCardImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const telRegex = /^TEL[^:]*:(.+)$/gim;
      const phones: string[] = [];
      let match;
      while ((match = telRegex.exec(text)) !== null) {
        const raw = match[1].trim().replace(/[\s\-().]/g, '');
        if (raw.length >= 6) phones.push(normalizePhone(raw));
      }
      if (phones.length > 0) await searchPhones(phones);
      else toast({ title: 'Aucun numéro trouvé dans le fichier' });
    } catch {
      toast({ title: 'Erreur de lecture', variant: 'destructive' });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddFriend = async (userId: string) => {
    try {
      await sendRequest.mutateAsync(userId);
      setSentRequests(prev => new Set(prev).add(userId));
      toast({ title: '🤝 Demande envoyée !' });
    } catch {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };

  const toggle = (value: string) => {
    setSelected(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  const handleInterestsDone = async () => {
    if (selected.length < MIN_INTERESTS || isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (user) {
        await savePreferences(user.id);
        if (!alive.current) return;
        await advanceOnboardingTo(user.id, 1);
      }
      if (!alive.current) return;
      setStep('ai-name');
    } catch {
      toast({ title: 'Choix non enregistrés', description: 'Réessaie : tes thèmes restent sélectionnés.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAiNameDone = async (chosenName = aiName) => {
    if (!chosenName.trim() || isSubmitting) return;
    if (!signupData) {
      if (!user) return;
      setIsSubmitting(true);
      try {
        await savePreferences(user.id, { interests: selected, aiName: chosenName });
        if (!alive.current) return;
        await advanceOnboardingTo(user.id, 2);
        if (!alive.current) return;
        setStep('find-friends');
      } catch {
        toast({ title: 'Choix non enregistrés', description: 'Réessaie pour continuer ton inscription.', variant: 'destructive' });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    // Le mot de passe n'est jamais stocké dans le navigateur.
    setShowPasswordPrompt(true);
  };

  const handlePasswordSubmitAndCreate = async () => {
    if (!signupData || !passwordForSignup || creationInFlight.current) return;

    // Verify HMAC integrity with the re-entered password
    const verified = await loadSignupData(passwordForSignup);
    if (!verified) {
      toast({ title: '⚠️ Mot de passe incorrect ou données corrompues', description: 'Vérifiez votre mot de passe ou recommencez l\'inscription.', variant: 'destructive' });
      setPasswordForSignup('');
      return;
    }
    if (creationInFlight.current || !alive.current) return;
    setShowPasswordPrompt(false);

    creationInFlight.current = true;
    setIsSubmitting(true);
    setStep('creating');
    let signupSucceeded = false;

    try {
      // Prevent duplicate signUp calls — if already attempted, redirect to login
      if (signupAttempted) {
        toast({
          title: '📧 Vérifiez votre email',
          description: 'Un lien de confirmation a déjà été envoyé à ' + signupData.email + '. Vérifiez votre boîte de réception (et les spams).',
        });
        clearSignupData();
        navigate('/login', { replace: true, state: { from: '/onboarding' } });
        return;
      }

      // 1. Create account
      setSignupAttempted(true);
      const { error } = await signUp(signupData.email, verified.password, signupData.name, signupData.dateOfBirth, {
        interests: selected, aiName: aiName.trim(),
      }, verified.phoneNumber);
      if (!alive.current) return;
      if (error) {
        // Handle rate limit specifically
        if (error.message?.toLowerCase().includes('rate limit') || (error as any).status === 429) {
          toast({
            title: '⏳ Trop de tentatives',
            description: 'Un email de confirmation a déjà été envoyé. Vérifiez votre boîte de réception et réessayez dans quelques minutes.',
          });
          clearSignupData();
          navigate('/login', { replace: true });
          return;
        }
        // Handle "user already registered"
        if (error.message?.toLowerCase().includes('already registered') || error.message?.toLowerCase().includes('already been registered')) {
          toast({
            title: 'Compte déjà existant',
            description: 'Un compte existe déjà avec cet email. Connectez-vous ou réinitialisez votre mot de passe.',
          });
          clearSignupData();
          navigate('/login', { replace: true });
          return;
        }
        toast({ title: 'Erreur d\'inscription', description: error.message, variant: 'destructive' });
        setSignupAttempted(false);
        setStep('ai-name');
        return;
      }

      signupSucceeded = true;

      // 2. Wait for user to be available (email confirmation required)
      let attempts = 0;
      let newUser = null;
      while (attempts < 10 && !newUser) {
        await new Promise(r => setTimeout(r, 500));
        const { data } = await supabase.auth.getUser();
        if (!alive.current) return;
        newUser = data?.user;
        attempts++;
      }

      if (!newUser) {
        // Email confirmation is required — redirect to login
        toast({
          title: '📧 Vérifiez votre email',
          description: 'Un lien de confirmation vous a été envoyé à ' + signupData.email,
        });
        clearSignupData();
        navigate('/login', { replace: true, state: { from: '/onboarding' } });
        return;
      }
      if (newUser.email?.trim().toLowerCase() !== verified.email.trim().toLowerCase()) {
        throw new Error('La session a changé. Reconnecte-toi au compte que tu viens de créer.');
      }

      const contactStatus = await finalizeSignupContact(newUser.id);
      if (!alive.current) return;
      if (contactStatus === 'conflict') {
        clearSignupData();
        navigate('/login', { replace: true, state: { from: '/onboarding' } });
        return;
      }

      // 4. Save interests & AI name
      await savePreferences(newUser.id);
      if (!alive.current) return;
      await advanceOnboardingTo(newUser.id, 2);
      if (!alive.current) return;
      clearSignupData();
      setSignupData(null);
      setAccountCreated(true);
      toast({ title: 'Compte créé ! 🎉' });

      setStep('find-friends');
    } catch (err: any) {
      if (!alive.current) return;
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
      if (signupSucceeded) {
        clearSignupData();
        setSignupData(null);
        navigate('/login', { replace: true, state: { from: '/onboarding' } });
        return;
      } else {
        setSignupAttempted(false);
      }
      setStep('ai-name');
    } finally {
      creationInFlight.current = false;
      setPasswordForSignup('');
      setIsSubmitting(false);
    }
  };

  const savePreferences = async (userId: string, preferences: OnboardingPreferences = { interests: selected, aiName }) => {
    await persistOnboardingPreferences(userId, preferences);
    if (!alive.current) return;
    const chosenName = preferences.aiName.trim();

    // Update Zeus welcome DM to use the chosen AI name
    if (chosenName !== 'Zeus') {
      try {
        const zeusId = '00000000-0000-0000-0000-000000000001';
        // Find the Zeus welcome conversation
        const { data: convs } = await supabase
          .from('conversation_participants')
          .select('conversation_id')
          .eq('user_id', userId);
        if (convs) {
          for (const cp of convs) {
            const { data: msgs } = await supabase
              .from('messages')
              .select('id, body')
              .eq('conversation_id', cp.conversation_id)
              .eq('sender_id', zeusId)
              .limit(1);
            if (msgs?.[0]) {
              const updated = msgs[0].body
                .replace(/Je suis \*\*Zeus\*\*/g, `Je suis **${chosenName}**`)
                .replace(/Zeus ⚡/g, `${chosenName} ⚡`);
              if (updated !== msgs[0].body) {
                await supabase.from('messages').update({ body: updated }).eq('id', msgs[0].id);
              }
            }
          }
        }
        // Also update the anonymous wall welcome
        await supabase
          .from('anonymous_wall_messages')
          .update({ message: `👋 Bienvenue sur Forsure ! Je suis ${chosenName}, ton compagnon IA. N'hésite pas à me parler si tu as besoin d'aide ou simplement envie de discuter. Amuse-toi bien ! ⚡` })
          .eq('author_id', zeusId)
          .eq('target_user_id', userId);
      } catch {}
    }
  };

  const handleContactChoice = async (skip: boolean) => {
    if (!user || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const status = await finalizeSignupContact(user.id, skip ? undefined : replacementPhone, skip);
      if (!alive.current) return;
      if (status === 'conflict') {
        toast({ title: 'Numéro indisponible', description: 'Choisis un autre numéro ou continue sans numéro.', variant: 'destructive' });
        return;
      }
      setContactConflict(false);
      setReplacementPhone('');
      setResumeAttempt(attempt => attempt + 1);
    } catch {
      if (alive.current) toast({ title: 'Numéro non enregistré', description: 'Vérifie le numéro et réessaie, ou continue sans numéro.', variant: 'destructive' });
    } finally {
      if (alive.current) setIsSubmitting(false);
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
    if (user) {
      try {
        // Server-side validation: checks step >= 2, name exists, 3+ interests
        const { data, error } = await supabase.rpc('complete_onboarding', {
          _user_id: user.id,
        } as any);
        if (!alive.current) return;
        if (error || data !== true) {
          console.error('[Onboarding] Server rejected completion:', error?.message);
          toast({ title: 'Erreur', description: 'Impossible de finaliser l\'onboarding. Vérifiez vos choix.', variant: 'destructive' });
          setIsSubmitting(false);
          return;
        }
      } catch (err: any) {
        console.error('[Onboarding] completion error:', err);
        toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
        setIsSubmitting(false);
        return;
      }
    }
    toast({ title: `Bienvenue sur ForSure ! 🎉`, description: `${aiName.trim()} est prêt à t'accompagner !` });
    navigate('/feed', { replace: true });
  };

  if (authLoading || isHydrating || resumeError) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4" role="status">
        {resumeError ? <>
          <p>Impossible de reprendre ton inscription. Tes choix ne sont pas perdus.</p>
          <Button onClick={() => setResumeAttempt(attempt => attempt + 1)}>Réessayer</Button>
        </> : <>
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>Reprise de ton inscription…</p>
        </>}
      </div>
    );
  }
  if (!signupData && !user && !hasSignupData()) return <Navigate to="/signup" replace />;

  if (contactConflict) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="pulse-card p-6 max-w-lg space-y-4">
          <h1 className="text-xl font-bold">Vérifie ton numéro de téléphone</h1>
          <p>Ce numéro est déjà associé à un compte. Tu peux en saisir un autre ou continuer sans numéro.</p>
          <Input type="tel" aria-label="Nouveau numéro de téléphone" value={replacementPhone}
            onChange={event => setReplacementPhone(event.target.value)} disabled={isSubmitting} maxLength={25} />
          <Button onClick={() => void handleContactChoice(false)} disabled={isSubmitting || !replacementPhone.trim()}>Enregistrer le numéro</Button>
          <Button variant="outline" onClick={() => void handleContactChoice(true)} disabled={isSubmitting}>Continuer sans numéro</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-center mb-6">
          <BrandLogo className="h-10 w-auto" />
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 'interests' ? 'bg-primary' : 'bg-primary/30'}`} />
          <div className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 'ai-name' || step === 'creating' ? 'bg-primary' : 'bg-primary/30'}`} />
          <div className={`w-2.5 h-2.5 rounded-full transition-colors ${step === 'find-friends' ? 'bg-primary' : 'bg-primary/30'}`} />
        </div>

        <AnimatePresence mode="wait">
          {step === 'interests' && (
            <motion.div
              key="interests"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pulse-card p-6 sm:p-8"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-3">
                  <Sparkles className="w-4 h-4" />
                  Étape 1/3
                </div>
                <h1 className="text-2xl font-bold text-foreground">Qu'est-ce qui t'intéresse ?</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  Choisis au moins {MIN_INTERESTS} sujets pour personnaliser ton fil
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {INTERESTS.map((item) => {
                  const isSelected = selected.includes(item.value);
                  return (
                    <motion.button
                      key={item.value}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggle(item.value)}
                      aria-pressed={isSelected}
                      disabled={isSubmitting}
                      className={`
                        relative flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 transition-all duration-200
                        ${isSelected
                          ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                          : `${item.color} hover:border-primary/30`
                        }
                      `}
                    >
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-1.5 right-1.5 bg-primary rounded-full p-0.5"
                        >
                          <Check className="w-3 h-3 text-primary-foreground" />
                        </motion.div>
                      )}
                      <span className="text-2xl">{item.emoji}</span>
                      <span className={`text-sm font-medium ${isSelected ? 'text-primary' : ''}`}>
                        {item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between">
                <Button
                  onClick={handleInterestsDone}
                  disabled={selected.length < MIN_INTERESTS || isSubmitting}
                  className="pulse-button-gradient px-6 gap-2"
                >
                  Suivant <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'ai-name' && (
            <motion.div
              key="ai-name"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="pulse-card p-6 sm:p-8"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-500 px-3 py-1 rounded-full text-sm font-medium mb-3">
                  <Zap className="w-4 h-4" />
                  Étape 2/3
                </div>
                <h1 className="text-2xl font-bold text-foreground">Nomme ton IA personnelle</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  Ton compagnon IA t'accompagnera partout sur ForSure. Il veille sur toi, t'écoute et peut poster pour toi.
                </p>
              </div>

              <div className="flex justify-center mb-6">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/30"
                >
                  <Zap className="w-12 h-12" />
                </motion.div>
              </div>

              <div className="mb-4">
                <Input
                  value={aiName}
                  onChange={e => setAiName(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Donne un nom à ton IA..."
                  maxLength={20}
                  className="text-center text-lg font-semibold h-12 rounded-xl"
                  autoFocus
                />
              </div>

              <div className="flex flex-wrap gap-2 justify-center mb-6">
                {AI_NAME_SUGGESTIONS.map(name => (
                  <button
                    key={name}
                    onClick={() => setAiName(name)}
                    disabled={isSubmitting}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                      aiName === name
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border/40 bg-secondary/40 text-muted-foreground hover:border-primary/30'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              {aiName.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-500/20 mb-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm shrink-0">
                      ⚡
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{aiName.trim()}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Salut ! Je suis <strong>{aiName.trim()}</strong>, ton compagnon IA. Je suis là pour toi ! 💬
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep('interests')}
                  disabled={isSubmitting}
                  className="text-muted-foreground"
                >
                  Retour
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => { setAiName('Zeus'); void handleAiNameDone('Zeus'); }}
                    disabled={isSubmitting}
                    className="text-muted-foreground"
                  >
                    Passer
                  </Button>
                  <Button
                    onClick={() => void handleAiNameDone()}
                    disabled={!aiName.trim() || isSubmitting}
                    className="pulse-button-gradient px-6 gap-2"
                  >
                    Suivant <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Password re-entry modal */}
          {showPasswordPrompt && (
            <motion.div
              key="password-prompt"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm px-4"
            >
              <div className="pulse-card p-6 sm:p-8 max-w-sm w-full">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h2 className="text-lg font-bold text-center mb-2">Confirmez votre mot de passe</h2>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Par sécurité, saisissez à nouveau votre mot de passe pour créer votre compte.
                </p>
                <form onSubmit={(e) => { e.preventDefault(); handlePasswordSubmitAndCreate(); }} className="space-y-4">
                  <div className="relative">
                    <Input
                      type="password"
                      value={passwordForSignup}
                      onChange={(e) => setPasswordForSignup(e.target.value)}
                      placeholder="Votre mot de passe"
                      className="text-center h-12"
                      autoFocus
                      required
                      minLength={10}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => setShowPasswordPrompt(false)} className="flex-1">
                      Retour
                    </Button>
                    <Button type="submit" disabled={passwordForSignup.length < 10} className="pulse-button-gradient flex-1">
                      Créer mon compte
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'creating' && (
            <motion.div
              key="creating"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="pulse-card p-8 sm:p-12 text-center"
            >
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <h2 className="text-xl font-bold text-foreground mb-2">Création de ton compte...</h2>
              <p className="text-sm text-muted-foreground">
                Configuration de ton profil et de {aiName.trim()} ⚡
              </p>
            </motion.div>
          )}

          {step === 'find-friends' && (
            <motion.div
              key="find-friends"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="pulse-card p-6 sm:p-8"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-3">
                  <Users className="w-4 h-4" />
                  Étape 3/3
                </div>
                <h1 className="text-2xl font-bold text-foreground">Retrouve tes amis</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  {isNative
                    ? 'Importe tes contacts pour retrouver tes amis déjà sur Forsure'
                    : isIOS
                      ? 'Exporte tes contacts depuis ton iPhone puis importe le fichier ici'
                      : isAndroid && hasPickerAPI
                        ? 'Sélectionne des contacts depuis ton Android pour les retrouver'
                        : isAndroid
                          ? 'Exporte tes contacts depuis ton Android puis importe le fichier ici'
                          : 'Importe un fichier de contacts (.vcf) pour retrouver tes amis'}
                </p>
              </div>

              <div className="space-y-3 mb-4">
                {/* Native Capacitor */}
                {isNative && (
                  <Button onClick={handleNativeContacts} disabled={searchingContacts} className="gap-2 w-full">
                    {searchingContacts ? (
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Phone className="w-4 h-4" />
                    )}
                    {searchingContacts ? 'Recherche...' : 'Importer mes contacts'}
                  </Button>
                )}

                {/* Web Android with Contact Picker API */}
                {!isNative && hasPickerAPI && (
                  <Button onClick={handlePickContacts} disabled={searchingContacts} className="gap-2 w-full">
                    {searchingContacts ? (
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Phone className="w-4 h-4" />
                    )}
                    {searchingContacts ? 'Recherche...' : 'Sélectionner mes contacts'}
                  </Button>
                )}

                {/* Web iOS */}
                {!isNative && isIOS && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".vcf,text/vcard,text/x-vcard"
                      onChange={handleVCardImport}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={searchingContacts}
                      className="gap-2 w-full"
                    >
                      <Upload className="w-4 h-4" />
                      Importer mes contacts (.vcf)
                    </Button>
                    <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                      <p className="font-medium text-foreground flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Comment faire sur iPhone :
                      </p>
                      <ol className="list-decimal list-inside space-y-0.5">
                        <li>Ouvrez l'app <strong>Contacts</strong></li>
                        <li>Sélectionnez les contacts à partager</li>
                        <li>Appuyez sur <strong>Partager</strong></li>
                        <li>Choisissez <strong>Enregistrer dans Fichiers</strong></li>
                        <li>Revenez ici et importez le fichier .vcf</li>
                      </ol>
                    </div>
                  </>
                )}

                {/* Web Android fallback */}
                {!isNative && !isIOS && !hasPickerAPI && isAndroid && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".vcf,text/vcard,text/x-vcard"
                      onChange={handleVCardImport}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={searchingContacts}
                      className="gap-2 w-full"
                    >
                      <Upload className="w-4 h-4" />
                      Importer mes contacts (.vcf)
                    </Button>
                    <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                      <p className="font-medium text-foreground flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Comment faire sur Android :
                      </p>
                      <ol className="list-decimal list-inside space-y-0.5">
                        <li>Ouvrez l'app <strong>Contacts</strong></li>
                        <li>Menu → <strong>Exporter</strong></li>
                        <li>Enregistrez le fichier .vcf</li>
                        <li>Revenez ici et importez-le</li>
                      </ol>
                    </div>
                  </>
                )}

                {/* Desktop fallback */}
                {!isNative && !isIOS && !isAndroid && !hasPickerAPI && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".vcf,text/vcard,text/x-vcard"
                      onChange={handleVCardImport}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={searchingContacts}
                      className="gap-2 w-full"
                    >
                      <Upload className="w-4 h-4" />
                      Importer un fichier contacts (.vcf)
                    </Button>
                  </>
                )}
              </div>

              {contactResults.length > 0 && (
                <ScrollArea className="max-h-48 mb-4">
                  <div className="space-y-2">
                    {contactResults.map(contact => (
                      <div key={contact.user_id} className="flex items-center justify-between p-2.5 rounded-xl bg-secondary/30">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar src={contact.avatar_url} alt={contact.name} size="sm" />
                          <span className="text-sm font-medium">{contact.name}</span>
                        </div>
                        {contact.is_friend || sentRequests.has(contact.user_id) ? (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            {contact.is_friend ? 'Ami' : 'Envoyé'}
                          </span>
                        ) : (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => handleAddFriend(contact.user_id)}>
                            <Users className="w-3.5 h-3.5" /> Ajouter
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep('ai-name')}
                  className="text-muted-foreground"
                  disabled={accountCreated || isSubmitting}
                >
                  Retour
                </Button>
                <Button
                  onClick={handleFinish}
                  disabled={isSubmitting}
                  className="pulse-button-gradient px-8"
                >
                  {isSubmitting ? 'Chargement…' : 'C\'est parti ! 🚀'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
