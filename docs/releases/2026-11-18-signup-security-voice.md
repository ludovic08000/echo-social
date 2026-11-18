# Inscription, droits sociaux et continuité vocale — 18 novembre 2026

## État du lot

Corrections préparées sur `codex/signup-onboarding-once-20261114`. Ce document ne constitue pas une preuve de fusion, d'application des migrations, de déploiement Edge ou de publication. La publication reste conditionnée à la revue des alertes demandée par le propriétaire.

## Changements

- L'inscription indépendante exige un âge déclaré de 18 ans côté formulaire et à la création Auth. Les comptes existants ne sont ni désactivés ni réévalués. Il ne s'agit pas d'une vérification d'âge par pièce d'identité.
- L'écran d'onboarding est isolé par compte. Une réponse asynchrone de l'ancien compte ne peut plus modifier le nouveau parcours.
- Les catégories explicites sont enregistrées dans une transaction unique : un thème retiré ne revient plus au prochain chargement. Les intérêts implicites et les autres comptes sont conservés ; les thèmes privés ne sont pas copiés dans le profil public.
- Le téléphone facultatif transite vers un brouillon serveur privé puis vers le profil après confirmation de l'e-mail. Il est retiré des métadonnées Auth avant stockage/retour au client. Un conflit propose une correction ou un abandon explicite ; aucun numéro existant n'est écrasé.
- L'ajout de participants aux conversations reste réservé aux RPC atomiques. Le client conserve l'écriture de son marqueur de lecture, mais ne peut plus déplacer son identité de participation ni usurper le créateur d'une conversation de groupe.
- Un utilisateur ordinaire rejoint un groupe social public comme membre. Les invitations privées et la gestion des rôles exigent l'autorité du créateur ou d'un administrateur existant. Le bootstrap administrateur du créateur reste effectué par le trigger existant.
- Le feed conserve son calcul et ses poids. La réponse de `feed-scoring` renvoie un rang et retire le score additif ainsi que les facteurs permettant d'extraire la confiance privée d'un auteur ; `Cache-Control: no-store` protège cette réponse personnalisée.
- Les expériences A/B et la configuration interne du feed sont réservées aux administrateurs. L'accès serveur du moteur et les valeurs de classement sont conservés.
- Les retours Stripe des abonnements fan et de l'export utilisent la liste de domaines de paiement déjà utilisée par le checkout créateur.
- Les journaux des e-mails conservent le statut et les identifiants de traitement, sans adresse e-mail, jeton de désabonnement ni erreur brute contenant ces données. Les envois, suppressions d'envoi et destinations ne sont pas modifiés.
- Les données vendeur et les titres du marché sont placés dans des messages de données, séparés de l'instruction système fixe. Les rôles privilégiés dans l'historique client restent refusés. Cela ne garantit pas qu'un modèle est immunisé contre toute injection ; l'autorité reste contrôlée côté serveur.
- Zeus conserve le mode conversation après une fin de capture sans parole, avec une temporisation de reprise. Le renouvellement des callbacks React ne ferme plus le micro. La reprise attend la fin de la réponse parlée. Pause, fermeture, arrière-plan, refus du micro et perte du droit vocal interrompent l'écoute. Aucun audio réel n'est enregistré par ces tests ou ce correctif.

## Preuves locales

- Régression complète : **351 fichiers réussis, 1 ignoré ; 2 441 tests réussis, 1 ignoré** (`.tmp-final-signup-security-voice-regression.log`).
- TypeScript : réussi (`.tmp-final-signup-security-voice-types.log`).
- Build production : réussi, avec contrôles des frontières du navigateur et des artefacts publics (`.tmp-signup-security-voice-build.log`). Avertissement de taille de chunks conservé ; aucun avertissement n'a été masqué.
- Approbation des appareils : **37 tests réussis** lors du build.
- Libsignal WASM réel : **6 sens d'échange réussis**, incluant rejeu, renouvellement de session, livraison retardée et rejet d'une substitution d'identité.
- Régression vocale : trois échecs reproduits avant correction ; après correction, deux réponses ordinaires consécutives dans la même conversation, reprise après silence, absence d'envoi vide, attente de fin de parole, pause et refus de permission sont testés.
- Les migrations d'inscription et d'autorité sont exécutées sur PostgreSQL PGlite avec des rôles réels. Les tests couvrent les refus d'accès, les transactions annulées et les parcours autorisés. Les neuf tests d'appartenance passent aussi avec la politique de lecture effectivement observée dans Cloud.

## Préflight Lovable Cloud en lecture seule

Le 18 novembre, l'éditeur SQL natif du projet `14bf9f2a-b211-4bff-8f3c-1cd3d8a0a907` a été utilisé pour lire uniquement les catalogues, signatures, définitions ciblées et privilèges. Aucune ligne de compte, message, audio, clé privée ou jeton n'a été lue ; aucune migration n'a été appliquée.

- La politique d'INSERT arbitraire des participants n'est plus présente : cette partie du signalement profond est ancienne. Le privilège INSERT demeure accordé mais ne suffit pas à lui seul à franchir RLS.
- En revanche, le client possède encore UPDATE sur `conversation_participants.conversation_id`, avec un contrôle limité à son `user_id` : le déplacement de sa propre participation reste une voie d'accès à fermer.
- `Users can join groups` n'impose que `auth.uid() = user_id` et ne limite pas le rôle. Les politiques UPDATE/DELETE consultent leur propre table ; la nouvelle vérification évite cette récursion.
- Les deux politiques de lecture générale des expériences et de la configuration du feed sont présentes.
- Les contrats des trois RPC de conversation, de `get_onboarding_state`, `advance_onboarding_step` et `complete_onboarding` correspondent aux prérequis du lot.
- Le seul trigger Auth applicatif observé est `on_auth_user_created` / `handle_new_user`. Les schémas `signup_private` et `social_authority` n'existent pas encore.

Les preuves détaillées restent dans les fichiers locaux `.tmp-cloud-*-preflight-20261118.txt`, sans données utilisateur.

## Ordre d'activation

1. Obtenir l'ordre explicite de fusion dans `main`, imposé par `AGENTS.md`, et conserver le commit de retour arrière du frontend. Ne pas fusionner un lot non relu pour contourner cette règle.
2. Appliquer avec le mécanisme de migration natif Lovable Cloud, sans rejouer les anciennes migrations :
   - `20261117160138_signup_onboarding_integrity.sql` ;
   - `20261117162110_membership_authority_and_trust_privacy.sql` ;
   - `20261118141427_restrict_internal_feed_configuration.sql`.
3. Vérifier les signatures, RLS, privilèges de fonctions/colonnes et l'absence d'exposition Data API des schémas privés. Refaire les contrôles sous les rôles réels. L'absence de droits sur un schéma et l'exclusion de la configuration Data API sont deux contrôles distincts.
4. Déployer uniquement les Edge Functions modifiées avec leurs imports `_shared` : `feed-scoring`, `create-fan-subscription`, `data-export`, `auth-email-hook`, `send-transactional-email`, `handle-email-unsubscribe`, `seller-ai-coach`, `zeus`.
5. Rafraîchir l'audit et qualifier les règles de lecture publique avec les privilèges effectifs. Un réseau social et le journal public de transparence des clés ne doivent pas être rendus privés pour effacer un signalement générique. Ne pas ignorer une alerte non vérifiée.
6. Publier le frontend seulement après levée des blocages, puis contrôler la version réellement servie, l'inscription confirmée, les échanges vocaux sur iOS/Android/Windows et la messagerie avec des comptes de test autorisés.

## Retour arrière et limites

- Un retour au frontend précédent reste possible : les RPC existantes et les données historiques ne sont pas supprimées. Les migrations sont additives pour les nouveaux contrats d'inscription ; les RPC de création de conversation restent inchangées.
- Ne pas rétablir une politique permettant de s'attribuer un rôle ou de déplacer une participation pour contourner un incident. Ne pas désactiver les vérifications cryptographiques ni recréer les clés d'un appareil.
- Ne pas supprimer le schéma de contacts privés lors d'un retour arrière : il peut contenir des numéros en attente de confirmation. Revenir au client précédent avant toute éventuelle modification serveur accompagnée d'un nouveau test.
- La voix actuelle utilise Web Speech dans le navigateur, et l'API de chat existante. Ce lot n'introduit pas un nouveau service OpenAI Realtime et ne promet pas une prise de parole simultanée pendant la lecture de Zeus.
- Tests micro/haut-parleur natifs sur un véritable iPhone, déploiement Edge avec contrôle Deno distant, contrôles après publication et nouvelle évaluation de sécurité Cloud restent des étapes d'activation, non des résultats acquis localement.
- R2 demeure hors du lot, selon l'instruction de le laisser de côté. Le signalement concernant son accès aux fichiers reste à qualifier avant de pouvoir annoncer que toutes les alertes sont levées. Aucune clé ou permission R2 n'a été modifiée.
- Le connecteur Lovable et la gestion des plugins ne répondent pas dans cette session ; l'accès aux catalogues a été rétabli par l'éditeur SQL natif. Aucune autorisation OAuth supplémentaire n'a été demandée ni supposée acquise.

Références : [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [politiques PostgreSQL](https://www.postgresql.org/docs/current/sql-createpolicy.html), [Sesame](https://signal.org/docs/specifications/sesame/), [fin d'une capture Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/end_event), [fin d'une réponse parlée](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/end_event).
