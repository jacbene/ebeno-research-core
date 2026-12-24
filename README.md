<div align="center">

# 🎓 Ebeno Research Platform

**L'analyse qualitative augmentée par l'IA — souveraine et interopérable.**

[![Version](https://img.shields.io/badge/version-3.8.0-blue)]()
[![License](https://img.shields.io/badge/license-AGPL--3.0%20%2B%20Enterprise-orange)]()
[![Self-Hosted](https://img.shields.io/badge/self--hosted-ready-success)]()
[![PWA](https://img.shields.io/badge/PWA-installable-purple)]()
[![Docs](https://img.shields.io/badge/docs-online-blue)](https://docs.ebenoresearch.com)

[Site web](https://ebenoresearch.com) · [Documentation](https://docs.ebenoresearch.com) · [Core repo](https://github.com/jacbene/ebeno-research-core) · [Contact](mailto:contact@ebenoresearch.com)

</div>

---

## 🎯 Qu'est-ce que Ebeno ?

Ebeno Research Platform est une plateforme **CAQDAS** (Computer-Assisted Qualitative Data Analysis Software) conçue pour les chercheurs en Sciences Humaines et Sociales.

Elle combine :
- **La puissance d'un CAQDAS complet** — codage, mémos, analyse thématique, collaboration
- **L'intelligence artificielle moderne** — transcription, résumés, suggestions, traduction
- **La souveraineté de vos données** — déploiement 100 % auto-hébergé possible
- **L'interopérabilité** — export/import au format standard REFI-QDA (NVivo, ATLAS.ti, MAXQDA)

---

## 💡 Pourquoi Ebeno ?

| Comparé à… | Ebeno |
|---|---|
| **NVivo / ATLAS.ti / MAXQDA** | Moderne, IA-native, 10× moins cher pour les chercheurs |
| **ChatGPT / Claude** | Conçu pour la recherche qualitative, conforme RGPD, traçabilité totale |
| **Outils gratuits basiques** | Complet, professionnel, avec IA locale, mémos, exports standards |

**Pour qui ?**
- 🎓 **Étudiants et doctorants** en SHS — un plan gratuit pour commencer
- 🔬 **Chercheurs** — des outils pro pour toute la durée d'un projet
- 🏛️ **Laboratoires et universités** — self-hosting, multi-utilisateurs, conformité RGPD

---

## ✨ Fonctionnalités clés

| Domaine | Fonctionnalités |
|---|---|
| **📝 CAQDAS** | Codage de segments, hiérarchie de codes, mémos analytiques, matrice de co-occurrence, nuage de mots, analyse thématique |
| **🤖 IA intégrée** | Suggestions de codes, analyse thématique automatique, résumés, extraction d'entités, traduction (5 langues), chat contextuel |
| **🎙️ Transcription** | Transcriptions audio/vidéo automatiques (Whisper local ou Deepgram), détection de langue, export |
| **📄 Sources** | Import PDF, DOCX, TXT, MD, audio, vidéo — extraction de texte automatique |
| **🤝 Collaboration** | Édition temps réel (Socket.IO), commentaires, curseurs partagés, gestion des membres |
| **🔗 Interopérabilité** | Export / import REFI-QDA (.qdpx) — compatible NVivo 14+, ATLAS.ti 23+, MAXQDA 2024+ |
| **📱 Mobile & offline** | PWA installable, brouillons automatiques, notes de terrain hors ligne + géolocalisation, cross-linking vers les entretiens |
| **🎤 Entretiens** | Documents qualitatifs (transcriptions marquées), métadonnées participant/date/durée/lieu, codage et analyse IA |
| **📝 Sondages** | Questionnaires (lien public, N répondants) et sondages oraux (liés à une transcription), export CSV, analyse IA |
| **📚 Bibliographie** | Ajout manuel, import BibTeX/RIS, recherche académique (Semantic Scholar + OpenAlex), intégrations Zotero et ORCID |
| **🌍 Multilingue** | Interface FR / EN / ES / PT / AR (RTL natif) |

### 🛡️ IA Vérifiable

**Chaque suggestion IA est marquée et validable.** Vous gardez le contrôle scientifique :

- 🤖 Badge **"Suggéré par IA"** sur chaque résultat
- ✅ **Valider** / ❌ **Rejeter** / ↺ **Réinitialiser** chaque suggestion
- Provenance indiquée (Ollama local, DeepSeek cloud, règle NER…)
- **Vous restez l'auteur** de votre analyse

---

## 🚀 Démarrage rapide

### Option 1 — SaaS (30 secondes, rien à installer)

1. Rendez-vous sur **[ebenoresearch.com](https://ebenoresearch.com)**
2. Cliquez sur **S'inscrire**
3. Créez votre premier projet

**Gratuit** : 1 projet, 50 actions IA/mois · **Pro** : à partir de 13 $/mois

### Option 2 — Self-Hosted (sur votre serveur)

Pour les universités et laboratoires avec exigences RGPD strictes :

```bash
git clone https://github.com/jacbene/ebeno-research-enterprise.git
cd ebeno-research-enterprise
chmod +x install.sh
./install.sh
```

**Ce que fait le script** :
- ✅ Génère les secrets (DB, JWT, MinIO, GlitchTip)
- ✅ Configure Caddy (SSL Let's Encrypt automatique)
- ✅ Démarre les 14 services Docker (backend, frontend, db, ollama, whisper, minio, mailpit, glitchtip…)
- ✅ Télécharge le modèle IA local (Llama 3.1)

**Prérequis** : Docker 24+, Docker Compose 2.20+, 16 GB RAM, 8 cœurs CPU, 60 GB disque.

Voir **[docs/INSTALL.md](docs/INSTALL.md)** pour le guide complet.

---

## 💰 Tarification

| Plan | Prix | Inclus |
|---|---|---|
| **Gratuit** | 0 € | 1 projet actif, 50 actions IA/mois |
| **Pro** | 13 $/mois (ou 130 $/an) | Projets illimités, 2 000 actions IA/mois, export PDF/Word |
| **Institution (SaaS)** | sur devis | 10 utilisateurs, 10 000 actions IA/mois, facturation centralisée |
| **Institution (Self-Hosted)** | licence annuelle sur devis | Déploiement sur votre infrastructure, souveraineté totale |

**Garantie satisfait ou remboursé de 14 jours** sur les abonnements Pro et Institution.

---

## 🔒 Sécurité & Souveraineté

### Modes de déploiement

| Mode | Localisation des données | RGPD |
|---|---|---|
| **SaaS (cloud)** | Europe (Render, Neon) + fournisseurs IA (DeepSeek, OpenAI) | ✅ Conforme (CCT en place) |
| **Self-Hosted** | **Votre serveur** — 100 % local si Ollama + MinIO + Whisper activés | ✅ **Souveraineté totale** |

### Garanties

- ✅ **2FA (TOTP)** disponible sur tous les comptes
- ✅ **Chiffrement** des données sensibles (bio, institution)
- ✅ **Droit à l'effacement** (RGPD art. 17) — suppression de compte avec délai de grâce de 30 jours
- ✅ **Export de données** à tout moment (JSON, `.qdpx`, TXT, PDF)
- ✅ **Aucune donnée utilisée pour entraîner des modèles**
- ✅ **Audit externe** : 8/8 vulnérabilités corrigées

Voir **[docs/DATA_GOVERNANCE.md](docs/DATA_GOVERNANCE.md)** pour la politique complète.

---

## 📚 Documentation

Toute la documentation utilisateur est centralisée sur **[docs.ebenoresearch.com](https://docs.ebenoresearch.com)** :

| Guide | Contenu |
|---|---|
| 🚀 **[Installation](docs/INSTALL.md)** | SaaS et Self-Hosted en détail |
| 📖 **[Guide utilisateur](docs/USER_GUIDE.md)** | De la création de projet à la publication |
| ❓ **[FAQ](docs/FAQ.md)** | Questions fréquentes (usage, tarifs, sécurité) |
| 🔄 **[Mises à jour](docs/UPDATE.md)** | `update.sh`, backup, rollback |
| 🔒 **[Gouvernance RGPD](docs/DATA_GOVERNANCE.md)** | Politique de traitement des données |
| 🔗 **[REFI-QDA](docs/REFI-QDA.md)** | Export / import NVivo, ATLAS.ti, MAXQDA |

---

## 📄 Licence

**Modèle Open Core** — deux dépôts distincts :

| Composant | Licence | Dépôt |
|---|---|---|
| **Cœur CAQDAS & IA** | [AGPL-3.0](LICENSE.md) | [ebeno-research-core](https://github.com/jacbene/ebeno-research-core) (public) |
| **Fonctionnalités Enterprise** | [Propriétaire](LICENSE-ENTERPRISE.md) | `ebeno-research-enterprise` (privé) — sur licence commerciale |

- **Cœur open source** : libre d'utilisation, de modification et de distribution (obligations AGPL).
- **Enterprise** : paiements, gestion d'organisations, Self-Hosted Docker. Licence annuelle sur devis.
- **Contributions** : bienvenues sur le dépôt public. Voir [CLA.md](CLA.md).

---

## 🤝 Support & Contact

- 📖 **Documentation** : [docs.ebenoresearch.com](https://docs.ebenoresearch.com)
- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues** : [github.com/jacbene/ebeno-research-core/issues](https://github.com/jacbene/ebeno-research-core/issues)
- 💼 **Contact institutionnel** : devis Self-Hosted, formation, accompagnement

**Délais de réponse** : Free 48h · Pro 24h · Institution 8h ouvrées.

---

<div align="center">

**Conçu par des chercheurs, pour des chercheurs.**

[⬆ Retour en haut](#-ebeno-research-platform)

</div>

