import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Send, Loader2, Pencil, Check, Zap, AlertTriangle, CheckCircle2,
  Plus, History, ArrowLeft, ShoppingBag, Sliders, Brain, Users, Clock,
  Sparkles, ChevronRight, BarChart3, Radio, Cpu, Shield, Globe, MessageSquare,
  Search, Mic
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useZeusSettings, useZeusAgentId, useContentStrikes } from '@/hooks/useZeusCompanion';
import { useZeusConversations, useZeusMessages } from '@/hooks/useZeusConversations';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { SafeMarkdown } from '@/components/SafeMarkdown';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { loadFeedWeights, type FeedWeights } from '@/lib/feedAlgorithm';
import {
  CONTENT_PREFS_CHANGED_EVENT,
  saveFeedPrefs,
  syncFeedPrefsFromServer,
} from '@/lib/feedPreferences';
import { parseFeedControlAction, type FeedPreferenceCommand } from '@/lib/feedControlActions';
import {
  isBrowserVoiceSupported,
  prepareSpokenAssistantReply,
  prepareBrowserVoiceInput,
  unlockZeusVoiceForSession,
} from '@/lib/zeusVoice';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useVoiceCommandAccess } from '@/hooks/useVoiceCommandAccess';
import { useZeusCommands, type ZeusCommandReceipt } from '@/hooks/useZeusCommands';
import { loadZeusActivity, formatZeusActivity, isZeusActivityQuestion } from '@/lib/zeusActivity';
import { findZeusRecipients, selectZeusRecipients, type ZeusRecipient } from '@/lib/zeusRecipients';
import { zeusCommandSchema, voiceConfirmation } from '@/lib/zeusCommands';
import { isZeusCapabilityCommand } from '@/lib/zeusCapabilities';
import { requireZeusCapability } from '@/lib/zeusRuntime';
import { findZeusFriendRequests } from '@/lib/zeusFriendRequests';
import { FONT_OPTIONS,TEXT_COLOR_OPTIONS,BG_COLOR_OPTIONS } from '@/hooks/useFeedCustomization';
import { speakAndWaitWithBrowserVoice } from '@/lib/zeusVoice';
import { ForSureVoiceHud } from '@/components/voice/ForSureVoiceHud';
import { ZeusAvatar3D } from '@/components/ZeusAvatar3D';
import {
  DEFAULT_ZEUS_PERSONA,
  reactZeusPersona,
  resetZeusPersona,
  type ZeusMood,
  type ZeusPersonaState,
} from '@/lib/zeusPersona';
import { inferZeusMood, voiceExpressionForMood } from '@/lib/zeusEmotion';
import { zeuxGoogleOrganizer } from '@/lib/zeuxGoogleOrganizer';


type Msg = { role: string; content: string; id?: string };
type ActiveTab = 'chat' | 'algo' | 'history';
type FeedAlgorithm = 'smart' | 'chronological' | 'friends_first';

interface ActionBlock {
  type: 'publish_post' | 'schedule_post' | 'create_story' | 'generate_image' | 'translate' | 'update_feed_config' | 'send_message' | 'start_call' | 'read_activity' | 'list_friend_requests' | 'show_friend_request_profile' | 'respond_friend_request' | 'update_feed_appearance' | 'google_connect' | 'calendar_list' | 'calendar_create' | 'place_search' | 'compute_route';
  call_type?: 'audio'|'video';
  body?: string;
  caption?: string;
  publish_at?: string;
  image_prompt?: string | null;
  prompt?: string;
  target_language?: string;
  translated_text?: string;
  conversation_id?: string;
  recipient_name?: string;
  message_text?: string;
  requester_name?: string;
  decision?: 'accept' | 'reject';
  font_family?: 'system' | 'inter' | 'georgia' | 'comic' | 'mono' | 'poppins' | 'playfair';
  text_color?: '' | '#FFFFFF' | '#1a1a2e' | '#e0c3fc' | '#ffd6e0' | '#c9f0ff' | '#d4fc79' | '#ffeaa7';
  background_color?: '' | '#0d0d1a' | '#1a1025' | '#f8f0ff' | '#fff0f5' | '#f0f9ff' | '#fefce8' | '#f5f5f4' | '#1c1917';
  summary?: string;
  command?: FeedPreferenceCommand;
  query?: string;
  origin?: string;
  destination?: string;
  travel_mode?: 'DRIVE'|'WALK'|'BICYCLE'|'TRANSIT';
  start?: {dateTime:string;timeZone?:string};
  end?: {dateTime:string;timeZone?:string};
  location?: string;
  description?: string;
}

interface ProductItem {
  id: string;
  title: string;
  price: number;
  thumbnail_url?: string;
  city?: string;
  condition?: string;
}

function parseProductsFromContent(content: string): { text: string; products: ProductItem[] | null } {
  const patterns = [/```forsure-products\s*\n([\s\S]*?)\n```/, /```forsure-products\s*([\s\S]*?)```/];
  for (const regex of patterns) {
    const match = content.match(regex);
    if (match) {
      try {
        const products = JSON.parse(match[1].trim());
        return { text: content.replace(match[0], '').trim(), products: Array.isArray(products) ? products : null };
      } catch { /* ignore */ }
    }
  }
  return { text: content, products: null };
}

function parseActionFromContent(content: string): { text: string; action: ActionBlock | null } {
  const patterns = [/```forsure-action\s*\n([\s\S]*?)\n```/, /```forsure-action\s*([\s\S]*?)```/];
  for (const regex of patterns) {
    const match = content.match(regex);
    if (match) {
      try {
        const candidate = JSON.parse(match[1].trim());
        if(isZeusCapabilityCommand(candidate?.type)){
          const parsed=zeusCommandSchema.safeParse(candidate);
          return {text:content.replace(match[0],'').trim(),action:parsed.success?parsed.data:null};
        }
        if (candidate?.type === 'update_feed_config') {
          const parsed = parseFeedControlAction(candidate);
          return { text: content.replace(match[0], '').trim(), action: parsed as ActionBlock | null };
        }
        return { text: content.replace(match[0], '').trim(), action: candidate };
      } catch { /* ignore */ }
    }
  }
  return { text: content, action: null };
}

function stripCodeBlocks(text: string): string {
  return text
    .replace(/```json\s*[\s\S]*?```/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .trim();
}

// ── Product cards ──
function ProductCards({ products, onNavigate }: { products: ProductItem[]; onNavigate: (id: string) => void }) {
  return (
    <div className="mt-2.5 space-y-1.5">
      <div className="flex items-center gap-1.5 mb-1">
        <ShoppingBag className="w-3.5 h-3.5 text-primary" />
        <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Marketplace</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {products.slice(0, 6).map((p) => (
          <button key={p.id} onClick={() => onNavigate(p.id)}
            className="rounded-xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-all text-left group hover:shadow-md">
            {p.thumbnail_url ? (
              <div className="aspect-square w-full overflow-hidden bg-muted">
                <img src={p.thumbnail_url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
            ) : (
              <div className="aspect-square w-full bg-muted flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-muted-foreground/30" />
              </div>
            )}
            <div className="p-1.5">
              <p className="text-[10px] font-medium text-card-foreground truncate">{p.title}</p>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-xs font-bold text-primary">{p.price}€</span>
                {p.city && <span className="text-[9px] text-muted-foreground truncate ml-1">{p.city}</span>}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Action card ──
function ActionCard({ action, onExecute, executing, executed }: {
  action: ActionBlock; onExecute: () => void; executing: boolean; executed: boolean;
}) {
  const labels: Record<string, { icon: React.ReactNode; label: string }> = {
    publish_post: { icon: <Send className="w-3.5 h-3.5" />, label: 'Publier ce post' },
    schedule_post: { icon: <Clock className="w-3.5 h-3.5" />, label: 'Programmer ce post' },
    create_story: { icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Créer cette story' },
    generate_image: { icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Générer image' },
    translate: { icon: <Globe className="w-3.5 h-3.5" />, label: 'Traduction' },
    google_connect: { icon: <Globe className="w-3.5 h-3.5" />, label: 'Connecter Google' },
    calendar_list: { icon: <Clock className="w-3.5 h-3.5" />, label: 'Lire mon agenda' },
    calendar_create: { icon: <Clock className="w-3.5 h-3.5" />, label: 'Ajouter à mon agenda' },
    place_search: { icon: <Search className="w-3.5 h-3.5" />, label: 'Rechercher ces lieux' },
    compute_route: { icon: <Globe className="w-3.5 h-3.5" />, label: 'Calculer ce trajet' },
    update_feed_config: { icon: <Sliders className="w-3.5 h-3.5" />, label: 'Ajuster algorithme' },
    send_message: { icon: <MessageSquare className="w-3.5 h-3.5" />, label: `Envoyer à ${action.recipient_name || 'un ami'}` },
    start_call: { icon: <Radio className="w-3.5 h-3.5" />, label: `Appel ${action.call_type==='video'?'vidéo':'audio'}` },
    respond_friend_request: { icon: <Users className="w-3.5 h-3.5" />, label: `${action.decision==='accept'?'Accepter':'Refuser'} la demande d’ami` },
    update_feed_appearance: { icon: <Sliders className="w-3.5 h-3.5" />, label: 'Personnaliser l’apparence du feed' },
  };
  const info = labels[action.type] || { icon: <Zap className="w-3.5 h-3.5" />, label: 'Action' };
  const preview = action.type === 'update_feed_config' ? (action.summary || '') : (action.message_text || action.body || action.caption || action.translated_text || action.prompt || '');

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-accent/50 border border-border space-y-2">
      <div className="flex items-center gap-1.5">
        <span className="text-primary">{info.icon}</span>
        <span className="text-[11px] font-semibold text-primary">{info.label}</span>
        {action.publish_at && (
          <span className="text-[10px] text-muted-foreground ml-auto">
            {new Date(action.publish_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}
      </div>
      {preview && <p className="text-xs text-foreground/80 bg-muted rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed border border-border text-[11px]">{preview}</p>}
      {executed ? (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" /><span>Exécuté ✓</span>
        </div>
      ) : (
        <Button size="sm" onClick={onExecute} disabled={executing}
          className="w-full h-8 text-[11px] rounded-xl">
          {executing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
          {executing ? 'En cours...' : 'Confirmer'}
        </Button>
      )}
    </div>
  );
}

// ── Feed Preview ──
function FeedPreviewBar({ friends, discovery, news, marketplace, algo, viralReduce, diversityBoost }: {
  friends: number; discovery: number; news: number; marketplace: number; algo: FeedAlgorithm; viralReduce: boolean; diversityBoost: number;
}) {
  const total = Math.max(1, friends + discovery + news + marketplace);
  const fPct = Math.round((friends / total) * 100);
  const dPct = Math.round((discovery / total) * 100);
  const nPct = Math.round((news / total) * 100);
  const mPct = Math.max(0, 100 - fPct - dPct - nPct);

  const posts = Array.from({ length: 10 }, (_, i) => {
    const rand = Math.random() * 100;
    if (algo === 'chronological') return 'chrono';
    if (algo === 'friends_first') return i < 7 ? 'friend' : rand < 50 ? 'discovery' : 'news';
    if (rand < fPct) return 'friend';
    if (rand < fPct + dPct) return 'discovery';
    if (rand < fPct + dPct + nPct) return 'news';
    return 'marketplace';
  });

  const colors: Record<string, string> = {
    friend: 'bg-primary', discovery: 'bg-violet-500', news: 'bg-sky-500', marketplace: 'bg-amber-500', chrono: 'bg-primary/60',
  };

  return (
    <div className="space-y-2 p-3 rounded-xl bg-muted/50 border border-border">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Aperçu du flux</span>
        <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}
          className="text-[9px] text-primary flex items-center gap-1">
          <Radio className="w-2.5 h-2.5" /> En direct
        </motion.span>
      </div>
      <div className="flex gap-px h-8 rounded-lg overflow-hidden border border-border">
        <motion.div animate={{ width: `${fPct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-primary/30 flex items-center justify-center min-w-0" title={`Amis: ${fPct}%`}>
          {fPct > 15 && <span className="text-[8px] text-primary-foreground font-bold">{fPct}%</span>}
        </motion.div>
        <motion.div animate={{ width: `${dPct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-violet-500/30 flex items-center justify-center min-w-0" title={`Découverte: ${dPct}%`}>
          {dPct > 15 && <span className="text-[8px] font-bold text-violet-700 dark:text-violet-200">{dPct}%</span>}
        </motion.div>
        <motion.div animate={{ width: `${nPct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-sky-500/30 flex items-center justify-center min-w-0" title={`Actualités: ${nPct}%`}>
          {nPct > 15 && <span className="text-[8px] font-bold text-sky-700 dark:text-sky-200">{nPct}%</span>}
        </motion.div>
        <motion.div animate={{ width: `${mPct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="bg-amber-500/30 flex items-center justify-center min-w-0" title={`Marketplace: ${mPct}%`}>
          {mPct > 15 && <span className="text-[8px] font-bold text-amber-700 dark:text-amber-200">{mPct}%</span>}
        </motion.div>
      </div>
      <div className="flex gap-1 justify-center">
        {posts.map((type, i) => (
          <motion.div key={i} layout initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 0.8 }}
            transition={{ delay: i * 0.04, type: 'spring' }}
            className={cn("w-3 h-4 rounded-sm", colors[type])} />
        ))}
      </div>
      <div className="flex gap-3 justify-center">
        <span className="flex items-center gap-1 text-[8px] text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-primary inline-block" /> Amis</span>
        <span className="flex items-center gap-1 text-[8px] text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-violet-500 inline-block" /> Découverte</span>
        <span className="flex items-center gap-1 text-[8px] text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-sky-500 inline-block" /> Actualités</span>
        <span className="flex items-center gap-1 text-[8px] text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-amber-500 inline-block" /> Market</span>
      </div>
    </div>
  );
}

// ── Algorithm Control Panel ──
function AlgorithmPanel() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [feedAlgo, setFeedAlgo] = useState<FeedAlgorithm>(() => {
    try { return JSON.parse(localStorage.getItem('content-prefs') || '{}').feedAlgorithm || 'smart'; } catch { return 'smart'; }
  });
  const [feedWeights, setFeedWeights] = useState<FeedWeights>(loadFeedWeights);
  const [diversityBoost, setDiversityBoost] = useState<number>(() => {
    try { return JSON.parse(localStorage.getItem('content-prefs') || '{}').diversityBoost ?? 50; } catch { return 50; }
  });
  const [viralReduce, setViralReduce] = useState<boolean>(() => {
    try { return JSON.parse(localStorage.getItem('content-prefs') || '{}').viralContentReduce ?? false; } catch { return false; }
  });
  const [lastChanged, setLastChanged] = useState<string | null>(null);

  const savePrefs = useCallback((patch: Record<string, any>) => {
    try {
      const prev = JSON.parse(localStorage.getItem('content-prefs') || '{}');
      localStorage.setItem('content-prefs', JSON.stringify({ ...prev, ...patch }));
    } catch {}
    if (user) void saveFeedPrefs(user.id, patch as any).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['posts'] });
  }, [queryClient, user]);

  const showFeedback = (label: string) => {
    setLastChanged(label);
    setTimeout(() => setLastChanged(null), 2000);
  };

  const updateAlgo = (algo: FeedAlgorithm) => {
    setFeedAlgo(algo); savePrefs({ feedAlgorithm: algo });
    const names = { smart: 'Intelligent', chronological: 'Chronologique', friends_first: 'Amis d\'abord' };
    showFeedback(names[algo]);
    toast.success(`Mode "${names[algo]}" activé`, { duration: 2000 });
  };
  const updateWeights = (w: FeedWeights, label: string) => {
    setFeedWeights(w);
    localStorage.setItem('feed-weights', JSON.stringify(w));
    window.dispatchEvent(new CustomEvent(CONTENT_PREFS_CHANGED_EVENT));
    if (user) void saveFeedPrefs(user.id, { weights: w }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    queryClient.invalidateQueries({ queryKey: ['partner-media', user?.id] });
    showFeedback(label);
  };
  const updateDiversity = (v: number) => { setDiversityBoost(v); savePrefs({ diversityBoost: v }); showFeedback('Diversité'); };
  const updateViral = (v: boolean) => {
    setViralReduce(v); savePrefs({ viralContentReduce: v }); showFeedback(v ? 'Filtre activé' : 'Filtre désactivé');
    toast.success(v ? 'Filtre anti-viral activé' : 'Filtre anti-viral désactivé', { duration: 2000 });
  };

  const algoOptions = [
    { id: 'smart' as FeedAlgorithm, icon: <Brain className="w-4 h-4" />, label: 'Intelligent', desc: 'L\'IA sélectionne le contenu optimal' },
    { id: 'chronological' as FeedAlgorithm, icon: <Clock className="w-4 h-4" />, label: 'Chronologique', desc: 'Par ordre de publication' },
    { id: 'friends_first' as FeedAlgorithm, icon: <Users className="w-4 h-4" />, label: 'Amis d\'abord', desc: 'Priorité à vos amis' },
  ];

  return (
    <div className="px-4 py-3 space-y-4 overflow-y-auto flex-1">
      <AnimatePresence>
        {lastChanged && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="text-[11px]">{lastChanged} — mise à jour en cours...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <FeedPreviewBar friends={feedWeights.friends} discovery={feedWeights.discovery} news={feedWeights.news}
        marketplace={feedWeights.marketplace} algo={feedAlgo} viralReduce={viralReduce} diversityBoost={diversityBoost} />

      <div className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Cpu className="w-3 h-3" /> Mode de tri
        </h3>
        <div className="space-y-1.5">
          {algoOptions.map(opt => (
            <motion.button key={opt.id} onClick={() => updateAlgo(opt.id)}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 text-left",
                feedAlgo === opt.id
                  ? "bg-primary/10 border-primary/30 shadow-sm"
                  : "border-border hover:bg-accent hover:border-primary/15"
              )}>
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                feedAlgo === opt.id ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground"
              )}>
                {opt.icon}
              </div>
              <div className="flex-1">
                <span className={cn("text-sm font-semibold", feedAlgo === opt.id ? "text-foreground" : "text-foreground/60")}>{opt.label}</span>
                <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
              </div>
              {feedAlgo === opt.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
            </motion.button>
          ))}
        </div>
      </div>

      {feedAlgo === 'smart' && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Sliders className="w-3 h-3" /> Pondération
          </h3>
          {[
            { key: 'friends' as keyof FeedWeights, label: 'Amis', color: 'bg-primary', hint: 'Contenu de vos amis' },
            { key: 'discovery' as keyof FeedWeights, label: 'Découverte', color: 'bg-violet-500', hint: 'Nouveau contenu à explorer' },
            { key: 'news' as keyof FeedWeights, label: 'Actualités', color: 'bg-sky-500', hint: 'Médias locaux et contenus positifs' },
            { key: 'marketplace' as keyof FeedWeights, label: 'Marketplace', color: 'bg-amber-500', hint: 'Produits et annonces' },
          ].map(item => (
            <div key={item.key} className="space-y-1.5 p-3 rounded-xl bg-muted/50 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground">{item.label}</span>
                  <p className="text-[9px] text-muted-foreground">{item.hint}</p>
                </div>
                <motion.span key={feedWeights[item.key]} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                  className={cn("text-sm font-bold tabular-nums px-2 py-0.5 rounded-md text-white", item.color)}>
                  {feedWeights[item.key]}%
                </motion.span>
              </div>
              <Slider
                value={[feedWeights[item.key]]}
                onValueChange={([v]) => updateWeights({ ...feedWeights, [item.key]: v }, item.label)}
                min={0} max={100} step={5}
              />
            </div>
          ))}
        </motion.div>
      )}

      <div className="space-y-2 p-3 rounded-xl bg-muted/50 border border-border">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-foreground">Diversité</span>
            <p className="text-[9px] text-muted-foreground">Niveau de diversification du contenu</p>
          </div>
          <motion.span key={diversityBoost} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
            className="text-xs font-bold text-primary">{diversityBoost}%</motion.span>
        </div>
        <Slider value={[diversityBoost]} onValueChange={([v]) => updateDiversity(v)} min={0} max={100} step={10} />
        <div className="flex justify-between text-[9px] text-muted-foreground">
          <span>Stable</span>
          <span>Exploratoire</span>
        </div>
      </div>

      <motion.div whileTap={{ scale: 0.98 }}
        className={cn("flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer",
          viralReduce ? "bg-primary/10 border-primary/25" : "bg-muted/50 border-border"
        )} onClick={() => updateViral(!viralReduce)}>
        <div className="flex items-center gap-2">
          <Shield className={cn("w-4 h-4", viralReduce ? "text-primary" : "text-muted-foreground")} />
          <div>
            <p className="text-xs font-semibold text-foreground">Filtre anti-viral</p>
            <p className="text-[9px] text-muted-foreground">
              {viralReduce ? 'Actif — contenu authentique' : 'Inactif — contenu populaire visible'}
            </p>
          </div>
        </div>
        <Switch checked={viralReduce} onCheckedChange={updateViral} />
      </motion.div>

      <div className="p-3 rounded-xl bg-accent/50 border border-border">
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          💡 <strong className="text-foreground/70">Astuce :</strong> Dites « <em className="text-primary">Optimise mon fil</em> » dans le chat pour une optimisation automatique.
        </p>
      </div>
    </div>
  );
}

// ── Main Component ──
export function ZeusCompanion({ inline = false }: { inline?: boolean } = {}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { zeusName, updateName } = useZeusSettings();
  const { data: zeusAgentId } = useZeusAgentId();
  const { unacknowledged, acknowledge, acknowledgeAll } = useContentStrikes();
  const [open, setOpen] = useState(inline);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isNewConversation, setIsNewConversation] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState('');
  const [executingAction, setExecutingAction] = useState<number | null>(null);
  const [executedActions, setExecutedActions] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [voiceHudOpen, setVoiceHudOpen] = useState(false);
  const [voiceHudError, setVoiceHudError] = useState<string | null>(null);
  const [voiceProcessing, setVoiceProcessing] = useState(false);
  const [voiceSpeaking,setVoiceSpeaking]=useState(false);
  const [personaState,setPersonaState]=useState<ZeusPersonaState>(DEFAULT_ZEUS_PERSONA);
  const [personaMood,setPersonaMood]=useState<ZeusMood>('joyful');
  const personaMoodRef=useRef<ZeusMood>('joyful');
  const voiceAbortRef=useRef<AbortController|null>(null);
  const playbackRef = useRef(0);
  const {execute:executeCommand}=useZeusCommands();
  const messagesRef=useRef(messages);messagesRef.current=messages;
  const hydratedConversationRef=useRef<string|null>(null);
  const conversationEpochRef=useRef(0);
  const [pendingAction,setPendingAction]=useState<{action:ActionBlock;messageId:string;createdAt:number;serverPreparedAt:number;choices:ZeusRecipient[];recipient?:ZeusRecipient;requiresConfirmation:boolean;preview:string}|null>(null);
  const pendingActionRef=useRef(pendingAction);pendingActionRef.current=pendingAction;
  const { voiceSettings, updateVoiceSettings } = useVoiceSettings();
  const { data: voiceAllowed = false, isPending: voiceAccessLoading } = useVoiceCommandAccess();
  const pauseVoiceReply=useCallback(()=>{
    playbackRef.current++;
    voiceAbortRef.current?.abort();
    setVoiceSpeaking(false);
  },[]);
  const speakReply=useCallback(async(text:string,signal?:AbortSignal)=>{
    if(signal?.aborted)return;
    if (!isBrowserVoiceSupported()) {
      setVoiceHudError('La synthèse vocale n’est pas disponible dans ce navigateur. La saisie reste utilisable.');
      return;
    }
    const playback = ++playbackRef.current;
    setVoiceSpeaking(false);
    try{
      const expression=voiceExpressionForMood(personaMoodRef.current);
      const played=await speakAndWaitWithBrowserVoice(prepareSpokenAssistantReply(text,'Vérifie la proposition à l’écran.'),{
        onStart: () => {
          if (playback === playbackRef.current && !signal?.aborted) setVoiceSpeaking(true);
        },
        lang:voiceSettings.voice_lang,rate:Math.min(2,Math.max(.5,voiceSettings.voice_speed*expression.rateMultiplier)),pitch:expression.pitch,volume:voiceSettings.voice_volume,
      },signal);
      if(!played && playback === playbackRef.current && !signal?.aborted) {
        setVoiceHudError('La lecture vocale n’a pas démarré ou a été interrompue. Vérifiez le son du navigateur.');
      }
    } finally {
      if (playback === playbackRef.current) setVoiceSpeaking(false);
    }
  },[voiceSettings.voice_lang,voiceSettings.voice_speed,voiceSettings.voice_volume]);
  useEffect(()=>()=>voiceAbortRef.current?.abort(),[]);
  const previousActorRef=useRef(user?.id);
  useEffect(()=>{
    if(previousActorRef.current===user?.id)return;
    previousActorRef.current=user?.id;conversationEpochRef.current++;hydratedConversationRef.current=null;pauseVoiceReply();setLoading(false);setVoiceProcessing(false);setPendingAction(null);setMessages([]);setConversationId(null);setVoiceHudOpen(false);setOpen(false);setExecutedActions(new Set());
  },[user?.id,pauseVoiceReply]);

  useEffect(()=>{
    const key=`forsure:zeus-persona:${user?.id??'guest'}`;
    try{
      const saved=localStorage.getItem(key);
      if(saved)setPersonaState({...DEFAULT_ZEUS_PERSONA,...JSON.parse(saved)});
    }catch{/* Corrupt local personality state falls back safely. */}
  },[user?.id]);
  useEffect(()=>{
    try{localStorage.setItem(`forsure:zeus-persona:${user?.id??'guest'}`,JSON.stringify(personaState));}catch{/* Storage is optional. */}
  },[personaState,user?.id]);

  const { data: conversations, refetch: refetchConversations } = useZeusConversations(zeusAgentId);
  const { data: loadedMessages } = useZeusMessages(conversationId);

  useEffect(() => {
    if (conversationId && loadedMessages && loadedMessages.length > 0 && hydratedConversationRef.current!==conversationId) {
      hydratedConversationRef.current=conversationId;
      setMessages(loadedMessages);
      setActiveTab('chat');
    }
  }, [loadedMessages,conversationId]);

  useEffect(() => {
    if (open && !conversationId && !isNewConversation && conversations && conversations.length > 0) {
      setConversationId(conversations[0].id);
    }
  }, [open, conversations, conversationId, isNewConversation]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { if (open && !voiceHudOpen && inputRef.current && activeTab === 'chat') inputRef.current.focus(); }, [open, activeTab, voiceHudOpen]);

  // Ref to hold a pending message that should be auto-sent once Zeus opens
  const pendingSendRef = useRef<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      setOpen(true);
      setActiveTab('chat');
      const detail = (e as CustomEvent)?.detail;
      setVoiceHudOpen(!detail?.action);
      if (typeof detail?.proactiveMessage === 'string' && detail.proactiveMessage.trim()) {
        setMessages((current) => [...current, { role: 'assistant', content: detail.proactiveMessage.trim() }]);
      } else if (detail?.action === 'translate' && detail?.text) {
        pendingSendRef.current = `Traduis ce texte : "${detail.text}"`;
        setInput(pendingSendRef.current);
      } else if (detail?.action === 'rewrite' && detail?.text) {
        pendingSendRef.current = `Réécris ce texte de manière plus élégante : "${detail.text}"`;
        setInput(pendingSendRef.current);
      } else if (detail?.action) {
        const prompts: Record<string, string> = {
          'search': '',
          'create-post': 'Aide-moi à créer une publication',
          'games': 'Aide-moi avec ce jeu',
          'live-help': 'Aide-moi pour mon live',
          'message-help': 'Aide-moi avec mes messages',
        };
        if (prompts[detail.action]) setInput(prompts[detail.action]);
      }
    };
    window.addEventListener('open-zeus', handler);
    return () => window.removeEventListener('open-zeus', handler);
  }, []);

  useEffect(() => {
    if (unacknowledged.length === 0 || open) return;
    const latest = unacknowledged[0] as any;
    const strikeId: string = latest?.id || 'zeus-strike';

    // Persist dismissal locally so closing the toast (X) silences this strike permanently
    let dismissed: string[] = [];
    try { dismissed = JSON.parse(localStorage.getItem('zeus-dismissed-strikes') || '[]'); } catch {}
    if (dismissed.includes(strikeId)) return;

    const markDismissed = () => {
      try {
        const cur = JSON.parse(localStorage.getItem('zeus-dismissed-strikes') || '[]');
        if (!cur.includes(strikeId)) {
          cur.push(strikeId);
          localStorage.setItem('zeus-dismissed-strikes', JSON.stringify(cur.slice(-100)));
        }
      } catch {}
    };

    toast.warning(latest.zeus_message || `${zeusName} a un message pour toi`, {
      id: `zeus-strike-${strikeId}`,
      duration: 8000,
      action: {
        label: 'Voir',
        onClick: () => { markDismissed(); setOpen(true); },
      },
      onDismiss: markDismissed,
      onAutoClose: markDismissed,
    });
  }, [unacknowledged.length]);

  const startNewConversation = useCallback(() => {
    conversationEpochRef.current++;hydratedConversationRef.current=null;pauseVoiceReply();setLoading(false);setVoiceProcessing(false);
    setPendingAction(null);
    setConversationId(null);
    setMessages([]);
    setExecutedActions(new Set());
    setIsNewConversation(true);
    setActiveTab('chat');
    setPersonaState(resetZeusPersona());personaMoodRef.current='joyful';setPersonaMood('joyful');
  }, [pauseVoiceReply]);

  const selectConversation = useCallback((id: string) => {
    conversationEpochRef.current++;hydratedConversationRef.current=null;pauseVoiceReply();setLoading(false);setVoiceProcessing(false);
    setPendingAction(null);
    setConversationId(id);
    setExecutedActions(new Set());
    setIsNewConversation(false);
    setActiveTab('chat');
  }, [pauseVoiceReply]);

  const executeAction = useCallback(async (action: ActionBlock, msgIndex: number, recipient?:ZeusRecipient, fromVoice=false):Promise<ZeusCommandReceipt> => {
    if (!user) return {ok:false,message:'Reconnectez-vous.'};
    const actionEpoch=conversationEpochRef.current;
    setExecutingAction(msgIndex);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Non authentifié');
      if(isZeusCapabilityCommand(action.type)){
        const proposal=pendingActionRef.current;
        if(!proposal||proposal.messageId!==messagesRef.current[msgIndex]?.id||Date.now()-proposal.createdAt>5*60_000){
          throw new Error('Cette proposition n’est plus active. Redonne-moi ta demande avant de confirmer.');
        }
        const command=zeusCommandSchema.parse(action);
        if(action.type==='send_message'||action.type==='start_call'||action.type==='respond_friend_request'||action.type==='show_friend_request_profile'){
          const pending=pendingActionRef.current;
          const selected=recipient??(pending?.messageId===messagesRef.current[msgIndex]?.id?pending?.recipient:undefined);
          const candidates=selected?[selected]:[];
          if(candidates.length!==1)throw new Error('Précisez la personne à contacter avant de confirmer.');
          recipient=candidates[0];
        }
        if(action.type==='start_call'){pauseVoiceReply();setVoiceHudOpen(false);setOpen(false);}
        const receipt=await executeCommand(command,recipient,proposal.messageId,fromVoice,proposal.serverPreparedAt,true);
        if(!receipt.ok)throw new Error(receipt.message);
        if(actionEpoch!==conversationEpochRef.current)return receipt;
        setExecutedActions(prev=>new Set([...prev,msgIndex]));setPendingAction(null);
        toast.success(receipt.message,receipt.undo?{duration:10000,action:{label:'Annuler',onClick:()=>{void receipt.undo!().then(()=>toast.success('Modification annulée')).catch(()=>toast.error('L’annulation n’est plus disponible.'));}}}:undefined);
        if(receipt.navigateTo){pauseVoiceReply();setVoiceHudOpen(false);setOpen(false);navigate(receipt.navigateTo);}
        return receipt;
      }

      if (action.type === 'translate') {
        // Translate is client-only: copy to clipboard
        if (action.translated_text) {
          await navigator.clipboard.writeText(action.translated_text);
          toast.success('Traduction copiée ! 📋');
        }
        setExecutedActions(prev => new Set([...prev, msgIndex]));
        return {ok:true,message:'La traduction est copiée.'};
      }

      if(action.type==='google_connect'){
        await zeuxGoogleOrganizer.connect();
        return {ok:true,message:'Ouverture de la connexion Google sécurisée.'};
      }
      if(action.type==='calendar_list'){
        const agenda=await zeuxGoogleOrganizer.listAgenda();
        const items=(agenda.items||[]) as Array<any>;
        const summary=items.length?items.slice(0,10).map(item=>`${item.start?.dateTime||item.start?.date||''} — ${item.summary||'Sans titre'}`).join('\n'):'Ton agenda est libre sur la période consultée.';
        setExecutedActions(prev=>new Set([...prev,msgIndex]));return {ok:true,message:summary};
      }
      if(action.type==='calendar_create'){
        const event=await zeuxGoogleOrganizer.createEvent({summary:action.summary,description:action.description,start:action.start,end:action.end,location:action.location},true) as any;
        setExecutedActions(prev=>new Set([...prev,msgIndex]));return {ok:true,message:`Événement ajouté : ${event.summary||action.summary}.`};
      }
      if(action.type==='place_search'){
        const result=await zeuxGoogleOrganizer.searchPlaces(action.query||'');const places=(result.places||[]) as Array<any>;
        setExecutedActions(prev=>new Set([...prev,msgIndex]));return {ok:true,message:places.length?places.slice(0,8).map(place=>`${place.displayName?.text||'Lieu'} — ${place.formattedAddress||''}${place.rating?` — ${place.rating}/5`:''}`).join('\n'):'Aucun lieu correspondant trouvé.'};
      }
      if(action.type==='compute_route'){
        const result=await zeuxGoogleOrganizer.computeRoute(action.origin||'',action.destination||'',action.travel_mode);const route=(result.routes||[])[0] as any;
        setExecutedActions(prev=>new Set([...prev,msgIndex]));return {ok:true,message:route?`Trajet estimé : ${Math.round((route.distanceMeters||0)/100)/10} km, durée ${route.duration||'indisponible'}.`:'Aucun trajet trouvé.'};
      }

      // Les outils de contenu historiques partagent le droit de publication et une proposition encore active.
      if(['schedule_post','create_story','generate_image'].includes(action.type)){
        const proposal=pendingActionRef.current;
        if(!proposal||proposal.messageId!==messagesRef.current[msgIndex]?.id||Date.now()-proposal.createdAt>5*60_000)throw new Error('Cette proposition n’est plus active. Redonne-moi ta demande.');
        await requireZeusCapability('publish_post',fromVoice);
      }
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const resp = await fetch(`${supabaseUrl}/functions/v1/agent-actions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ action,from_voice:fromVoice }),
      });

      const result = await resp.json();
      if (!resp.ok) throw new Error(result.error || 'Erreur');

      // Refresh feed after post/story
      if (action.type === 'schedule_post') {
        queryClient.invalidateQueries({ queryKey: ['posts'] });
      }
      if (action.type === 'create_story') {
        queryClient.invalidateQueries({ queryKey: ['stories'] });
      }

      toast.success(result.message || 'Action exécutée ! 🎉');
      setExecutedActions(prev => new Set([...prev, msgIndex]));
      return {ok:true,message:result.message||'Action exécutée.'};
    } catch (err: any) {
      if(actionEpoch!==conversationEpochRef.current)return {ok:false,message:'La conversation a changé.'};
      console.error('Zeus action error:', err);
      toast.error(err.message || 'Erreur lors de l\'action');
      return {ok:false,message:err.message||'Le résultat n’a pas été confirmé.'};
    } finally {
      if(actionEpoch===conversationEpochRef.current)setExecutingAction(null);
    }
  }, [user, queryClient, executeCommand, conversationId,pauseVoiceReply,navigate]);

  const preparePendingAction=useCallback(async(content:string,messageId:string,sourceEpoch=conversationEpochRef.current):Promise<string>=>{
    if(sourceEpoch!==conversationEpochRef.current)return '';
    const {action}=parseActionFromContent(content);
    if(!action){setPendingAction(null);return content;}
    if(!isZeusCapabilityCommand(action.type)){
      setPendingAction({action,messageId,createdAt:Date.now(),serverPreparedAt:Date.now(),choices:[],requiresConfirmation:true,preview:action.body||action.prompt||'La proposition est prête.'});return content;
    }
    const command=zeusCommandSchema.parse(action);
    const capability=await requireZeusCapability(command.type);
    if(sourceEpoch!==conversationEpochRef.current)return '';
    const friendTarget=command.type==='respond_friend_request'||command.type==='show_friend_request_profile';
    const choices:ZeusRecipient[]=(command.type==='send_message'||command.type==='start_call')?await findZeusRecipients(command.recipient_name):friendTarget?
      (await findZeusFriendRequests(command.requester_name)).map(request=>({user_id:request.requester_id,name:request.name,avatar_url:request.avatar_url,friendship_id:request.friendship_id})):[];
    if(sourceEpoch!==conversationEpochRef.current)return '';
    if(choices.length>50)throw new Error('Précise le nom complet de la personne.');
    if((friendTarget||command.type==='send_message'||command.type==='start_call')&&!choices.length){setPendingAction(null);return friendTarget?'Je ne trouve aucune demande d’ami en attente avec ce nom.':'Je ne trouve pas cette personne. Peux-tu préciser son nom complet ?';}
    const recipient=choices.length===1?choices[0]:undefined;
    if(!capability.requiresConfirmation&&choices.length<=1){
      setPendingAction(null);const receipt=await executeCommand(command,recipient,messageId,false,Date.now(),false);
      if(!receipt.ok)throw new Error(receipt.message);
      if(sourceEpoch!==conversationEpochRef.current)return '';
      if(receipt.navigateTo){pauseVoiceReply();setVoiceHudOpen(false);setOpen(false);navigate(receipt.navigateTo);}
      return receipt.message;
    }
    let question='La proposition est prête. Dis « je confirme » pour la valider, ou « annule ».';
    if(choices.length>1)question='Plusieurs personnes correspondent : '+choices.map(person=>person.name).join(', ')+'. Qui veux-tu contacter ?';
    else if(action.type==='send_message')question='Envoyer à '+recipient!.name+' : « '+action.message_text+' ». Tu confirmes ?';
    else if(action.type==='start_call')question='Lancer un appel '+(action.call_type==='video'?'vidéo':'audio')+' à '+recipient!.name+' ? Tu confirmes ?';
    else if(action.type==='publish_post')question='Publier sur ton feed : « '+action.body+' ». Tu confirmes ?';
    else if(action.type==='respond_friend_request')question=(action.decision==='accept'?'Accepter':'Refuser')+' la demande d’ami de '+recipient!.name+' ? Tu confirmes ?';
    else if(action.type==='update_feed_config')question='Modifier ton feed : '+action.summary+' Tu confirmes ?';
    else if(action.type==='update_feed_appearance')question='Modifier l’apparence de ton feed : '+[
      action.font_family!==undefined?'police '+FONT_OPTIONS.find(option=>option.id===action.font_family)?.label:undefined,
      action.text_color!==undefined?'texte '+TEXT_COLOR_OPTIONS.find(option=>option.id===action.text_color)?.label:undefined,
      action.background_color!==undefined?'fond '+BG_COLOR_OPTIONS.find(option=>option.id===action.background_color)?.label:undefined,
    ].filter(Boolean).join(', ')+'. Tu confirmes ?';
    setPendingAction({action,messageId,createdAt:Date.now(),serverPreparedAt:capability.serverPreparedAt,choices,recipient,requiresConfirmation:capability.requiresConfirmation,preview:question});
    return question+'\n\n```forsure-action\n'+JSON.stringify(action)+'\n```';
  },[executeCommand,navigate,pauseVoiceReply]);

  const sendMessage = useCallback(async (
    overrideText?: string,
    options: { fromVoice?: boolean } = {},
  ): Promise<boolean> => {
    const text = overrideText || input.trim();
    if (!text || loading) return false;
    const personaReaction=reactZeusPersona(personaState,text);
    setPersonaState(personaReaction.state);personaMoodRef.current=personaReaction.mood;setPersonaMood(personaReaction.mood);
    if(personaReaction.intercept){
      const reply=personaReaction.reply??'Je préfère arrêter cet échange.';
      setMessages(previous=>[...previous,{role:'user',content:text},{role:'assistant',content:reply,id:crypto.randomUUID()}]);
      setInput('');
      if(options.fromVoice)await speakReply(reply,voiceAbortRef.current?.signal);
      return true;
    }
    if (options.fromVoice && (voiceAccessLoading || !voiceAllowed)) {
      setVoiceHudError('Les commandes vocales sont réservées aux créateurs avec un abonnement actif.');
      return false;
    }
    const voiceSignal=voiceAbortRef.current?.signal;
    const sourceEpoch=conversationEpochRef.current;
    const isCurrent=()=>sourceEpoch===conversationEpochRef.current;
    const pending=pendingActionRef.current;
    const decision=voiceConfirmation(text);
    const choice=pending&&pending.choices.length>1?selectZeusRecipients(pending.choices,text):[];
    if(user&&(isZeusActivityQuestion(text)||(pending&&(decision||choice.length)))){
      setLoading(true);
      try{
        let reply:string;
        let skipSpeech=false;
        const replyId=crypto.randomUUID();
        if(isZeusActivityQuestion(text)){
          reply=await preparePendingAction('```forsure-action\n{"type":"read_activity"}\n```',replyId,sourceEpoch);
        }else if(Date.now()-pending!.createdAt>5*60_000){setPendingAction(null);reply='Cette proposition a expiré. Redonne-moi ta demande.';}
        else if(decision==='cancel'){setPendingAction(null);reply='D’accord, j’annule la proposition.';}
        else if(choice.length===1&&!decision){
          if(!pending!.requiresConfirmation){
            const index=messagesRef.current.findIndex(message=>message.id===pending!.messageId);
            const receipt=await executeAction(pending!.action,index,choice[0],options.fromVoice);reply=receipt.message;skipSpeech=!!receipt.navigateTo;
          }else{setPendingAction({...pending!,recipient:choice[0]});reply='Tu as choisi '+choice[0].name+'. Dis « je confirme » pour continuer, ou « annule ».';}
        }
        else if(!pending!.recipient&&pending!.choices.length>1){reply='Précise le nom complet de la personne avant de confirmer.';}
        else{
          const index=messagesRef.current.findIndex(message=>message.id===pending!.messageId);
          if(index<0)throw new Error('La proposition n’est plus disponible. Redonne-moi ta demande.');
          const receipt=await executeAction(pending!.action,index,pending!.recipient,options.fromVoice);
          reply=receipt.message;skipSpeech=pending!.action.type==='start_call'||!!receipt.navigateTo;setPendingAction(null);
        }
        if(!isCurrent())return false;
        personaMoodRef.current=inferZeusMood(reply,personaMoodRef.current);setPersonaMood(personaMoodRef.current);
        setMessages(previous=>[...previous,{role:'user',content:text},{role:'assistant',content:reply,id:replyId}]);setInput('');
        if(options.fromVoice&&!skipSpeech)await speakReply(reply,voiceSignal);
        return true;
      }catch(error){if(!isCurrent())return false;const message=error instanceof Error?error.message:'Le bilan n’a pas pu être vérifié.';setMessages(previous=>[...previous,{role:'assistant',content:message}]);setVoiceHudError(message);return false;}
      finally{if(isCurrent())setLoading(false);}
    }
    setPendingAction(null);

    // Guest mode: check 3-question limit
    if (!user) {
      const guestCount = parseInt(localStorage.getItem('forsure-zeus-guest-count') || '0', 10);
      if (guestCount >= 3) {
        toast.info('Inscrivez-vous pour continuer à utiliser Zeus', {
          description: '3 questions d\'essai utilisées. Créez un compte gratuit !',
          action: { label: "S'inscrire", onClick: () => navigate('/signup') },
        });
        return false;
      }
    }

    if (!zeusAgentId) {
      toast.error('Zeus est momentanément indisponible. Réessayez dans un instant.');
      return false;
    }

    const userMsg: Msg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      let headers: Record<string, string> = {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      };

      if (user) {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('Not authenticated');
        headers['Authorization'] = `Bearer ${session.access_token}`;
      } else {
        headers['Authorization'] = `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`;
      }

      const resp = await fetch(`${supabaseUrl}/functions/v1/agent-chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          agent_id: zeusAgentId,
          conversation_id: user ? conversationId : null,
          message: userMsg.content,
          input_mode: options.fromVoice ? 'voice' : 'text',
          user_country: navigator.language.match(/-([A-Z]{2})$/i)?.[1]?.toUpperCase(),
        }),
      });
      if(!isCurrent())return false;

      if (user) {
        const convId = resp.headers.get('X-Conversation-Id');
        if (convId && convId !== conversationId) {
          // L’historique de la nouvelle conversation ne doit pas écraser la réponse en cours ni son identifiant de confirmation.
          hydratedConversationRef.current=convId;setConversationId(convId);setIsNewConversation(false);refetchConversations();
        }
      }

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: 'Erreur' }));
        throw new Error(err.message || err.error || 'Erreur');
      }

      // Increment guest counter
      if (!user) {
        const prev = parseInt(localStorage.getItem('forsure-zeus-guest-count') || '0', 10);
        localStorage.setItem('forsure-zeus-guest-count', String(prev + 1));
      }

      const reader = resp.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      const assistantId=crypto.randomUUID();
      setMessages(prev => [...prev, { role: 'assistant', content: '',id:assistantId }]);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if(!isCurrent()){await reader.cancel();return false;}
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nlIndex;
          while ((nlIndex = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, nlIndex).trim();
            buffer = buffer.slice(nlIndex + 1);
            if (!line.startsWith('data: ') || line === 'data: [DONE]') continue;
            try {
              const parsed = JSON.parse(line.slice(6));
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                assistantContent += content;
                setMessages(prev => {
                  const copy = [...prev];
                  copy[copy.length - 1] = { role: 'assistant', content: assistantContent,id:assistantId };
                  return copy;
                });
              }
            } catch {}
          }
        }
      }

      if (!assistantContent) {
        try {
          const json = await resp.json();
          assistantContent = json.result || json.error || 'Pas de réponse';
          setMessages(prev => {
            const copy = [...prev];
            copy[copy.length - 1] = { role: 'assistant', content: assistantContent,id:assistantId };
            return copy;
          });
        } catch {}
      }

      if(user){
        assistantContent=await preparePendingAction(assistantContent,assistantId,sourceEpoch);
        if(!isCurrent())return false;
        setMessages(previous=>previous.map(message=>message.id===assistantId?{...message,content:assistantContent}:message));
      }
      personaMoodRef.current=inferZeusMood(assistantContent,personaMoodRef.current);setPersonaMood(personaMoodRef.current);
      // After guest response, show remaining count
      if (!user) {
        const remaining = 3 - parseInt(localStorage.getItem('forsure-zeus-guest-count') || '0', 10);
        if (remaining > 0) {
          toast.info(`${remaining} question${remaining > 1 ? 's' : ''} d'essai restante${remaining > 1 ? 's' : ''}`, { duration: 3000 });
        } else {
          toast.info('Vous avez utilisé vos 3 questions d\'essai !', {
            description: 'Inscrivez-vous pour discuter sans limite avec Zeus.',
            action: { label: "S'inscrire", onClick: () => navigate('/signup') },
            duration: 6000,
          });
        }
      }
      if (options.fromVoice) {
        await speakReply(prepareSpokenAssistantReply(
          assistantContent,
          'J’ai préparé une proposition. Vérifiez-la et confirmez toute action à l’écran.',
        ),voiceSignal);
      }
      return true;
    } catch (err: any) {
      if(!isCurrent())return false;
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ ${err.message}` }]);
      if (options.fromVoice) {
        await speakReply('Je n’ai pas pu traiter cette demande. Vérifiez le message affiché.',voiceSignal).catch(()=>undefined);
      }
      return false;
    } finally {
      if(isCurrent())setLoading(false);
    }
  }, [
    input,
    zeusAgentId,
    conversationId,
    loading,
    refetchConversations,
    user,
    navigate,
    voiceAllowed,
    voiceAccessLoading,
    queryClient,executeAction,preparePendingAction,speakReply,
    personaState,
  ]);

  // Auto-send pending translate/rewrite messages
  useEffect(() => {
    if (open && pendingSendRef.current && zeusAgentId && !loading) {
      const text = pendingSendRef.current;
      pendingSendRef.current = null;
      sendMessage(text);
    }
  }, [open, zeusAgentId, loading, sendMessage]);

  const handleRename = () => {
    if (newName.trim()) { updateName.mutate(newName.trim()); }
    setEditingName(false);
  };

  const openVoiceAssistant = useCallback(() => {
    if (!user) return;
    setVoiceHudError(null);
    setVoiceHudOpen(true);
  }, [user]);

  const prepareVoiceListening = useCallback(() => {
    if (!voiceAllowed || voiceAccessLoading) return;
    pauseVoiceReply();
    voiceAbortRef.current=new AbortController();
    setVoiceHudError(null);
    updateVoiceSettings({ voice_enabled: true });
    unlockZeusVoiceForSession();
    prepareBrowserVoiceInput();
  }, [voiceAllowed, voiceAccessLoading, updateVoiceSettings, pauseVoiceReply]);

  const speakVoiceIntro = useCallback(() => {
    if (!voiceAllowed || voiceAccessLoading) return;
    prepareVoiceListening();
    void speakReply(`Bonjour, je suis ${zeusName}. Je vous écoute.`,voiceAbortRef.current?.signal)
      .catch(()=>setVoiceHudError('La voix de Zeus n’a pas pu démarrer. Vérifiez le son du navigateur.'));
  }, [
    prepareVoiceListening,
    zeusName,
    voiceAllowed,
    voiceAccessLoading,
    speakReply,
  ]);

  const submitVoiceCommand = useCallback(async (command: string, _source: 'voice' | 'text' = 'voice') => {
    setVoiceHudError(null);
    setVoiceProcessing(true);
    const signal=voiceAbortRef.current?.signal;
    const sourceEpoch=conversationEpochRef.current;
    // Everything submitted from the voice HUD must receive an audible answer,
    // including typed fallback text when recognition is unavailable.
    const completed = await sendMessage(command, { fromVoice: voiceAllowed });
    if(sourceEpoch!==conversationEpochRef.current)return;
    setVoiceProcessing(false);
    if(signal?.aborted)return;
    if (completed) {
      if(signal?.aborted)return;
      setOpen(true);
      return;
    }
    setVoiceHudError('La demande n’a pas pu être traitée. Réessayez ou envoyez-la dans le chat.');
    throw new Error('La demande n’a pas été confirmée.');
  }, [sendMessage,voiceAllowed]);

  const readActivityAloud=useCallback(async()=>{
    if(!user?.id){setVoiceHudError('Reconnecte-toi pour lire ton bilan.');return;}
    const sourceEpoch=conversationEpochRef.current;
    pauseVoiceReply();voiceAbortRef.current=new AbortController();prepareBrowserVoiceInput();unlockZeusVoiceForSession();updateVoiceSettings({voice_enabled:true});
    const signal=voiceAbortRef.current.signal;
    setVoiceProcessing(true);setVoiceHudError(null);
    try{
      const activity=await loadZeusActivity(user.id);
      if(sourceEpoch!==conversationEpochRef.current||signal.aborted)return;
      queryClient.setQueryData(['zeus-activity',user.id],activity);
      const reply=formatZeusActivity(activity);setMessages(previous=>[...previous,{role:'assistant',content:reply,id:crypto.randomUUID()}]);
      await speakReply(reply,signal);
    }catch(error){if(sourceEpoch===conversationEpochRef.current&&!signal.aborted)setVoiceHudError(error instanceof Error?error.message:'Le bilan n’est pas disponible.');}
    finally{if(sourceEpoch===conversationEpochRef.current)setVoiceProcessing(false);}
  },[pauseVoiceReply,queryClient,user?.id,speakReply,updateVoiceSettings]);

  const closeVoiceAssistant = useCallback(() => {
    pauseVoiceReply();
    setVoiceHudOpen(false);
    setVoiceHudError(null);
  }, [pauseVoiceReply]);

  const closeAssistant = useCallback(() => {
    closeVoiceAssistant();
    setOpen(false);
  }, [closeVoiceAssistant]);

  const latestAssistantMessage = [...messages].reverse().find(message => message.role === 'assistant');
  const latestReply = latestAssistantMessage
    ? parseActionFromContent(parseProductsFromContent(latestAssistantMessage.content).text).text
    : '';

  const guestCount = parseInt(localStorage.getItem('forsure-zeus-guest-count') || '0', 10);
  const guestLimitReached = !user && guestCount >= 3;
  const avatarMood: ZeusMood = !voiceSpeaking && (loading || voiceProcessing) ? 'thinking' : personaMood;

  const tabs = [
    { id: 'chat' as ActiveTab, icon: <MessageSquare className="w-3.5 h-3.5" />, label: 'Chat' },
    ...(user ? [
      { id: 'algo' as ActiveTab, icon: <Sliders className="w-3.5 h-3.5" />, label: 'Algo' },
      { id: 'history' as ActiveTab, icon: <History className="w-3.5 h-3.5" />, label: 'Historique' },
    ] : []),
  ];

  return (
    <>
      {/* Mobile entry point: without it the assistant is unreachable on the feed sidebar-free layout. */}
      <AnimatePresence>
        {user && !open && !inline && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={() => { setOpen(true); setVoiceHudOpen(true); }}
            className={cn(
              "fixed bottom-[80px] right-4 z-[55] flex h-12 items-center justify-center gap-2 rounded-full px-4",
              "bg-primary text-primary-foreground shadow-lg hover:shadow-xl active:scale-95 transition-all group md:hidden",
              inline && "hidden"
            )}
            aria-label={`Ouvrir ${zeusName}`}
          >
            <Zap className="w-6 h-6" />
            <span className="text-xs font-semibold">{zeusName}</span>
            {unacknowledged.length > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center text-destructive-foreground ring-2 ring-background shadow-md">
                {unacknowledged.length}
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden={voiceHudOpen || undefined}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={cn(
              "relative flex flex-col overflow-hidden bg-card border border-border shadow-xl",
              inline
                ? "w-full h-[420px] max-h-[420px] rounded-2xl"
                : "fixed bottom-[80px] right-5 z-[55] w-[390px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-120px)] md:right-8 rounded-2xl"
            )}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-border bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ZeusAvatar3D compact mood={avatarMood} speaking={voiceSpeaking} name={zeusName} />
                  {editingName ? (
                    <div className="flex items-center gap-1">
                      <Input value={newName} onChange={e => setNewName(e.target.value)} className="h-7 w-28 text-sm rounded-lg" maxLength={20} autoFocus onKeyDown={e => e.key === 'Enter' && handleRename()} />
                      <button onClick={handleRename} className="text-primary"><Check className="w-4 h-4" /></button>
                      <button onClick={() => setEditingName(false)} className="text-muted-foreground"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-foreground">{zeusName}</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                      <button onClick={() => { setNewName(zeusName); setEditingName(true); }} className="text-muted-foreground/40 hover:text-muted-foreground transition-colors">
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {user && (
                    <button
                      onClick={openVoiceAssistant}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
                      title="Commande vocale"
                      aria-label="Ouvrir la commande vocale"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={startNewConversation} className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-all" title="Nouvelle conversation">
                    <Plus className="w-4 h-4" />
                  </button>
                  {!inline && (
                    <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Tab Bar */}
            <div className="flex px-3 pt-2 pb-1 gap-1 bg-card">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => { setActiveTab(tab.id); if (tab.id === 'history') refetchConversations(); }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-medium tracking-wide transition-all duration-200",
                    activeTab === tab.id
                      ? "text-primary bg-primary/10 border border-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent border border-transparent"
                  )}>
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Strike warnings */}
            {activeTab === 'chat' && unacknowledged.length > 0 && (
              <div className="mx-3 mt-1 px-3 py-2 rounded-xl bg-destructive/10 border border-destructive/20">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-destructive mt-0.5 shrink-0" />
                  <p className="text-[11px] text-destructive leading-relaxed flex-1">
                    {(unacknowledged[0] as any).zeus_message || 'Alerte : contenu signalé détecté.'}
                  </p>
                  <button
                    onClick={() => acknowledgeAll.mutate()}
                    disabled={acknowledgeAll.isPending}
                    className="text-[10px] font-semibold text-destructive hover:text-destructive/80 underline shrink-0 disabled:opacity-50"
                    aria-label="Marquer comme lu"
                  >
                    Compris
                  </button>
                </div>
              </div>
            )}

            {/* Chat Content */}
            {activeTab === 'chat' && (
              <>
                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
                  {messages.length === 0 && (
                    <div className="text-center py-4">
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="mb-8">
                        <ZeusAvatar3D mood={avatarMood} speaking={voiceSpeaking} name={zeusName} />
                      </motion.div>
                      <p className="text-sm font-semibold text-foreground">
                        {zeusName} <span className="text-muted-foreground font-normal">est en ligne</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 mb-4">Votre assistant IA personnel</p>
                      
                      {/* Capabilities */}
                      <div className="text-left mx-1 space-y-1 mb-4">
                        {[
                          { icon: <Pencil className="w-3 h-3" />, text: 'Création et publication automatique' },
                          { icon: <Search className="w-3 h-3" />, text: 'Recherche sur internet en temps réel' },
                          { icon: <ShoppingBag className="w-3 h-3" />, text: 'Recherche marketplace' },
                          { icon: <Globe className="w-3 h-3" />, text: 'Traduction multilingue' },
                          { icon: <MessageSquare className="w-3 h-3" />, text: 'Assistance conversationnelle' },
                          { icon: <Shield className="w-3 h-3" />, text: 'Sécurité de votre compte' },
                        ].map((cap, idx) => (
                          <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + idx * 0.05 }}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-accent/30">
                            <span className="text-primary/60">{cap.icon}</span>
                            <span className="text-[11px] text-muted-foreground">{cap.text}</span>
                          </motion.div>
                        ))}
                      </div>

                      {/* Quick actions */}
                      <div className="flex flex-wrap gap-1.5 justify-center">
                        {[
                          { label: '✍️ Post', value: 'Publie un post motivant' },
                          { label: '🌍 Traduis', value: 'Traduis en anglais' },
                          { label: '🛍️ Market', value: 'Cherche un produit' },
                          { label: '🔍 Recherche', value: 'Cherche sur internet' },
                        ].map(s => (
                          <button key={s.value} onClick={() => setInput(s.value)}
                            className="text-[11px] px-3 py-1.5 rounded-full text-foreground/60 hover:text-foreground transition-all border border-border hover:border-primary/30 hover:bg-accent">
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {messages.map((msg, i) => {
                    let displayText = msg.content;
                    let action: ActionBlock | null = null;
                    let products: ProductItem[] | null = null;

                    if (msg.role === 'assistant') {
                      const actionResult = parseActionFromContent(displayText);
                      displayText = actionResult.text;
                      action = actionResult.action;
                      if (action) console.log('[Zeus] Action parsed:', action);
                      const productResult = parseProductsFromContent(displayText);
                      displayText = productResult.text;
                      products = productResult.products;
                      displayText = stripCodeBlocks(displayText);
                    }

                    return (
                      <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                        {msg.role === 'assistant' && (
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-1 mr-1.5 bg-primary/10 border border-primary/20">
                            <Zap className="w-3 h-3 text-primary" />
                          </div>
                        )}
                        <div className={cn(
                          'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                          msg.role === 'user'
                            ? 'rounded-br-lg bg-primary text-primary-foreground'
                            : 'rounded-bl-lg bg-muted border border-border text-foreground'
                        )}>
                          {msg.role === 'assistant' ? (
                            <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:m-0 [&>ul]:mt-1 [&_a]:text-primary [&_code]:text-primary [&_code]:bg-primary/10 [&_code]:rounded [&_code]:px-1">
                              <SafeMarkdown>{displayText}</SafeMarkdown>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap">{displayText}</p>
                          )}
                          {action && (
                            <ActionCard action={action} onExecute={() => executeAction(action!, i)}
                              executing={executingAction === i} executed={executedActions.has(i)} />
                          )}
                          {products && <ProductCards products={products} onNavigate={(id) => navigate(`/marketplace/product/${id}`)} />}
                        </div>
                      </motion.div>
                    );
                  })}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-1 mr-1.5 bg-primary/10 border border-primary/20">
                        <Zap className="w-3 h-3 text-primary" />
                      </div>
                      <div className="rounded-2xl rounded-bl-lg px-4 py-3 border border-border bg-muted">
                        <div className="flex gap-1.5">
                          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-primary" />
                          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-primary" />
                          <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-primary" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="px-3 py-3 border-t border-border bg-card">
                  {guestLimitReached ? (
                    <div className="flex flex-col items-center gap-2 py-1">
                      <p className="text-xs text-muted-foreground text-center">Vous avez utilisé vos 3 questions d'essai</p>
                      <Button size="sm" className="rounded-xl w-full" onClick={() => navigate('/signup')}>
                        S'inscrire pour continuer
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={e => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
                      <Input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                        placeholder={personaState.ended?'Conversation interrompue — démarrez-en une nouvelle':!user ? `Essayez Zeus (${Math.max(0, 3 - guestCount)} restantes)...` : `Message ${zeusName}...`}
                        className="flex-1 rounded-xl h-10 text-sm"
                        disabled={personaState.ended||loading || !zeusAgentId} />
                      <Button type="submit" size="icon" disabled={personaState.ended||!input.trim() || loading || !zeusAgentId}
                        className="h-10 w-10 rounded-xl">
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  )}
                </div>
              </>
            )}

            {activeTab === 'algo' && <div className="flex-1 overflow-hidden flex flex-col"><AlgorithmPanel /></div>}

            {activeTab === 'history' && (
              <div className="flex-1 overflow-y-auto">
                <div className="px-3 pt-3 pb-1">
                  <button onClick={startNewConversation}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-primary hover:bg-accent transition-all text-[11px] font-medium">
                    <Plus className="w-4 h-4" />
                    Nouvelle conversation
                  </button>
                </div>
                {(!conversations || conversations.length === 0) ? (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    <History className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
                    <p>Aucune conversation</p>
                  </div>
                ) : (
                  <div className="p-2 space-y-1">
                    {conversations.map((conv: any) => (
                      <button key={conv.id} onClick={() => selectConversation(conv.id)}
                        className={cn(
                          "w-full text-left px-3.5 py-3 rounded-xl transition-all duration-200 group border",
                          conversationId === conv.id
                            ? "border-primary/25 bg-primary/5 shadow-sm"
                            : "border-transparent hover:bg-accent hover:border-border"
                        )}>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-foreground truncate flex-1">{conv.title || 'Conversation'}</p>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(conv.updated_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* The voice interface must escape the transformed, clipped chat panel.
          Rendering it at the document root makes the microphone entry point
          consistently open the full-screen assistant on desktop and mobile. */}
      {voiceHudOpen && typeof document !== 'undefined' && createPortal(
        <ForSureVoiceHud
          assistantName={zeusName}
          errorMessage={voiceHudError}
          onClose={closeAssistant}
          onSpeakIntro={speakVoiceIntro}
          onPrepareListening={prepareVoiceListening}
          onPauseListening={pauseVoiceReply}
          onReadActivity={readActivityAloud}
          speaking={voiceSpeaking}
          confirmation={pendingAction?{
            preview:pendingAction.preview,
            choices:pendingAction.choices,
            selected:pendingAction.recipient?.user_id,
          }:undefined}
          onChooseRecipient={id=>{if(pendingAction){const recipient=pendingAction.choices.find(person=>person.user_id===id);if(recipient)void sendMessage(recipient.name);}}}
          language={voiceSettings.voice_lang}
          onSubmitCommand={submitVoiceCommand}
          processing={voiceProcessing}
          voiceAllowed={voiceAllowed && !voiceAccessLoading}
          onUpgrade={() => { closeVoiceAssistant(); navigate('/creator'); }}
          onShowChat={closeVoiceAssistant}
          reply={latestReply}
          mood={personaMood}
        />,
        document.body,
      )}
    </>
  );
}
