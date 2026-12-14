# 📋 Rapport de Reprise Technique — Ebeno Research Platform

**Version** : v3.5.0
**Dernière mise à jour** : 13 Décembre 2026
**État global** : 🟢 Production Stable | 🟡 Dettes techniques mineures | 🔴 En attente (Paiements)

---

## 1. Infrastructure & Architecture

### 1.1 SaaS Cloud (Production)
| Composant | Technologie | Statut |
| :--- | :--- | :--- |
| Frontend | React 18 + Vite + TypeScript | ✅ Déployé (Render) |
| Backend | Node.js + Express + Knex + Socket.IO | ✅ Déployé (Render) |
| Base de données | PostgreSQL (Neon) | ✅ Connectée |
| Stockage | Cloudinary | ✅ Opérationnel |
| IA Texte | DeepSeek / OpenAI (fallback) | ✅ Opérationnel |
| IA Audio | Deepgram / Whisper (fallback) | ✅ Opérationnel |
| Emails | Brevo API | ✅ Opérationnel |
| Monitoring | Sentry | ✅ Opérationnel |
| PWA | Workbox | ✅ Installable |

### 1.2 Self-Hosted (Docker - Enterprise)
*Architecture 100% souveraine pour les universités.*
| Service | Technologie | Souveraineté |
| :--- | :--- | :--- |
| IA Locale | Ollama (llama3.1) | ✅ Local |
| Stockage | MinIO (S3-compatible) | ✅ Local |
| Base de données | PostgreSQL 15 | ✅ Local |
| Transcription | Whisper Local | ✅ Local |
| Emails | Mailpit | ✅ Local |
| Monitoring | GlitchTip | ✅ Local |

---

## 2. Modèle Open Core & Licences

Le code est divisé en deux dépôts pour protéger le modèle économique :
- **`ebeno-research-core`** (Public, licence AGPL-3.0) : Moteur CAQDAS, chat IA, gestion de projet.
- **`ebeno-research-enterprise`** (Privé, licence propriétaire) : Paiements Startbutton, gestion des organisations, configuration Docker.

### 2.1 Système de Licence Ed25519
- **Fonctionnement** : Vérification cryptographique hors-ligne (aucun appel réseau).
- **Clé Publique** : Intégrée dans `backend/src/services/licenseService.ts`.
- **Clé Privée** : Stockée de manière sécurisée par le vendeur (`license-private-key.pem`). **Ne jamais commiter.**
- **Stockage** : La licence active est persistée dans la table `system_settings` de la base de données (survit aux redéploiements Render).
- **Interface** : Page d'activation disponible dans l'Admin (`/admin/license`).

---

## 3. Fonctionnalités Clés (État actuel)

### 3.1 CAQDAS & Analyse Qualitative
- Codage interactif, nuage de mots, analyse de co-occurrence.
- **Interopérabilité** : Export et Import au format standard **REFI-QDA (.qdpx)** (compatible NVivo, Atlas.ti, MAXQDA).

### 3.2 Intelligence Artificielle
- **Cascade IA** : Priorité à l'IA locale (Ollama) → Fallback Cloud (DeepSeek/OpenAI).
- Analyse thématique automatique, transcription audio, résumés, traduction.
- Transparence : Composant `AIProvenance` indiquant si un résultat vient de l'IA ou a été validé par un humain.

### 3.3 Paiements
- Intégration **Startbutton** (Cartes bancaires en USD).
- Webhook sécurisé (HMAC SHA512).
- *En attente* : Clés API de production pour valider le flux réel.

---

## 4. Sécurité & Audits
- **Audit externe** : 8/8 vulnérabilités corrigées (SSRF, contrôles d'accès, webhooks).
- **Authentification** : JWT, 2FA (TOTP), auto-logout sur expiration.
- **Base de données** : Politique stricte de gestion des migrations (`.ts` ↔ `.js` automatisée au boot).

---

## 5. Déploiement & DevOps

### 5.1 Script d'installation universitaire (`install.sh`)
- Génération automatique des secrets (DB, JWT, MinIO, GlitchTip).
- Génération du fichier `Caddyfile` pour le SSL automatique (Let's Encrypt).
- Déploiement des conteneurs via Docker Compose.

### 5.2 Commandes utiles
```bash
# Lancer l'installation Enterprise sur un serveur Linux
chmod +x install.sh && ./install.sh

# Tester le build backend/frontend
cd backend && npx tsc --noEmit
cd frontend && npx tsc --noEmit
```
## 6. Dettes Techniques & Roadmap

🟠 Priorité Moyenne

☐ Paiements : Tester avec les clés Startbutton réelles en production.
☐ Tests E2E : Refaire passer la suite Playwright complète sur un Codespace (après les changements Open Core).
☐ Script de mise à jour : Créer update.sh pour faciliter les mises à jour des instances Self-Hosted.

🟡 Priorité Normale (V3)

☐ Optimisation Frontend : Réintroduire le code splitting (Vite manualChunks) de manière sécurisée (sans casser l'ordre de chargement de React).
☐ Brouillons : Ajouter des brouillons automatiques (localStorage) sur d'autres champs de texte.

---

## 7. Règles d'Or de Développement

1. Environnement : Termux (Android) → Utiliser ~/tmp (pas de /tmp). export NODE_OPTIONS="--max-old-space-size=2048".
2. Knex : Toujours utiliser hasTable() et hasColumn() avant les migrations. Synchronisation .ts / .js automatisée dans server.ts.
3. React/i18n : Jamais d'appel à t() dans un .map(). Utiliser startTransition() pour les rendus lourds.
4. Stockage : Jamais de stockage local sur Render (éphémère). Toujours passer par storageService (Cloudinary ou MinIO).
5. Ordre des routes Express : Les routes spécifiques (/memos, /segments) avant les routes génériques (/:id, /:projectId). ⚠️ Bug critique déjà rencontré.
6. Git Token : Expire tous les 90 jours. Régénérer sur GitHub si le push échoue.
7. Cache HTTP : Cache-Control: no-store sur les routes qui retournent des données dynamiques.
8. MinIO : forcePathStyle: true est obligatoire dans le client S3, sinon les URLs sont cassées.
9. Licence : La clé publique ne doit jamais avoir d'espace ou de retour à la ligne avant le -----BEGIN PUBLIC KEY-----.

---

## 8. Comptes de Test (Neon DB)
Rôle Email Mot de passe
Admin / Pro contact@ebenoresearch.com Berny752901
Free test@test.com 123456
Organisation Université de Test (owner: jacquesbene301)
IDs utiles :

· User admin : 1790108972430-r97bi2o3
· Projet de test : project-1790284937983-9utsdpkc

