# Guide utilisateur — Ebeno Research Platform

**De votre première connexion à votre première publication.**

Ce guide vous accompagne pas à pas dans l'utilisation d'Ebeno : créer un projet, importer vos sources, coder, analyser avec l'IA, collaborer et exporter.

---

## Sommaire

1. [Premiers pas](#1-premiers-pas)
2. [Importer vos sources](#2-importer-vos-sources)
3. [Coder vos données](#3-coder-vos-données)
4. [Mémos analytiques](#4-mémos-analytiques)
5. [Analyse assistée par IA](#5-analyse-assistée-par-ia)
6. [Visualisations](#6-visualisations)
7. [Collaboration](#7-collaboration)
8. [Exports](#8-exports)
9. [Travail sur mobile](#9-travail-sur-mobile)
10. [Paramètres du compte](#10-paramètres-du-compte)
11. [Outils de collecte et de recherche](#11-outils-de-collecte-et-de-recherche)

---

## 1. Premiers pas

### Créer un compte

1. Rendez-vous sur **[ebenoresearch.com](https://ebenoresearch.com)**
2. Cliquez sur **S'inscrire**
3. Confirmez votre email via le lien reçu
4. Connectez-vous

> 💡 **Conseil** : activez la **2FA (authentification à deux facteurs)** dans Paramètres → Sécurité. C'est gratuit et recommandé pour les données de recherche.

### Créer votre premier projet

1. Depuis le Dashboard, cliquez sur **Nouveau projet**
2. Choisissez un **template** :
   - **Vierge** — pour un projet libre
   - **Entretien** — codes et mémo pré-configurés pour analyser des entretiens
   - **Observation** — structure pour notes de terrain
   - **Documentaire** — analyse de corpus écrits
   - **Équipe** — projet multi-utilisateurs
3. Donnez un titre, une description, choisissez la langue

Le template pré-remplit **2-3 codes** et **1-2 mémos** pour vous guider.

> 💡 **Conseil** : pour un premier projet, choisissez **Entretien** — il vous montre à quoi ressemble un codebook structuré.

---

## 2. Importer vos sources

Ebeno accepte **trois types de sources** :

| Type | Formats | Utilité |
|---|---|---|
| **Documents** | PDF, DOCX, TXT, MD | Corpus écrits, articles, rapports |
| **Audio / Vidéo** | MP3, WAV, MP4, M4A, WebM | Entretiens, observations |
| **Texte brut** | Coller du texte | Notes rapides |

### Importer un document

1. Dans votre projet → **Documents** → **Uploader**
2. Sélectionnez le fichier (PDF, DOCX…)
3. Le texte est extrait automatiquement (pour PDF/DOCX)
4. Le document apparaît dans la liste

### Importer un audio (entretien)

1. **Nouvelle transcription** → sélectionnez le fichier audio
2. La transcription démarre automatiquement :
   - **Whisper Local** (si activé en self-hosted)
   - **Deepgram** (cloud, fallback)
   - **OpenAI Whisper** (dernier recours)
3. La transcription apparaît dans la liste avec le statut `COMPLETED`

> ⏱️ **Comptez 1 à 5 minutes** pour un entretien de 30 minutes (selon la longueur et le service utilisé).

### Suivre l'utilisation de vos quotas IA

Chaque action IA consomme du quota :
- **Plan gratuit** : 50 actions/mois
- **Plan Pro** : 2 000 actions/mois
- **Plan Institution** : 10 000 actions/mois (pool partagé)

Consultez votre consommation dans **Paramètres → Quotas**.

---

## 3. Coder vos données

**Le cœur du CAQDAS.**

### Créer un code

1. Ouvrez un document ou une transcription
2. **Sélectionnez un passage** dans le texte
3. Un menu apparaît → **Créer un code**
4. Tapez le nom du code (ex: `Motivation`, `Obstacles`)
5. Optionnel : donnez-lui une **couleur**

> 💡 **Bonne pratique** : utilisez des **codes courts et significatifs** (1-3 mots). Créez un **dictionnaire de codes** dans un mémo pour garder la cohérence.

### Coder un segment existant

1. Sélectionnez un segment déjà codé
2. Le menu affiche les codes actuels
3. Vous pouvez :
   - **Ajouter** un code supplémentaire (multi-codage)
   - **Supprimer** un code

### Codes suggérés par l'IA

1. Cliquez sur **Codes suggérés** dans le panneau latéral
2. L'IA analyse votre texte et propose 5-10 codes
3. **Chaque suggestion est marquée** (badge "Suggéré par IA")
4. Choisissez :
   - **✓ Valider** — le code est ajouté à votre codebook
   - **✕ Rejeter** — le code est ignoré
   - **↺ Réinitialiser** — remet la suggestion en attente

> ⚠️ **Important** : les codes suggérés par IA sont **des propositions**, pas des décisions. **Vous restez le seul auteur** de votre analyse. Validez ou rejetez consciemment chaque suggestion.

### Hiérarchie de codes

1. Dans le panneau **Codes**, créez un code parent (ex: `Institutions`)
2. Créez un code enfant (ex: `Institutions → Confiance`)
3. Glissez-déposez pour organiser

### Voir tous les extraits d'un code

1. Cliquez sur un code dans le panneau **Codes**
2. Tous ses segments apparaissent en dessous
3. Cliquez sur un extrait pour naviguer directement dans le document

---

## 4. Mémos analytiques

**Votre journal de bord de chercheur.**

### Créer un mémo lié à un code

1. Dans le panneau **Codes**, cliquez sur l'icône **📝** à côté d'un code
2. Écrivez votre note analytique (théorisation, hypothèse, remarque)
3. Elle est sauvegardée automatiquement

> 💡 **Bonne pratique** : écrivez un mémo chaque fois qu'un code vous semble important. C'est ce qui distingue une analyse superficielle d'une théorisation.

### Créer un mémo de projet

1. Dans le projet → **Mémos** → **Nouveau mémo**
2. Titre + contenu (Markdown supporté)
3. Vous pouvez le lier à un document, un code, ou le laisser libre

### Brouillons automatiques

Dans **tous les éditeurs de mémos** (projet et code) :
- Votre texte est **sauvegardé automatiquement** toutes les 1 seconde
- Si vous fermez la fenêtre par erreur, votre brouillon est **restauré**
- Un badge **💾 Brouillon restauré** s'affiche
- Le brouillon est effacé après enregistrement réussi

> 💡 **Vous pouvez fermer l'onglet sans crainte** : rien n'est perdu.

---

## 5. Analyse assistée par IA

**L'IA propose, vous validez.**

### Résumés automatiques

1. Sur un document ou un mémo → **Résumer**
2. L'IA génère un résumé structuré (3-5 phrases)
3. Le résumé porte un badge **IA** avec la provenance (Ollama local, DeepSeek cloud…)

### Analyse thématique

1. Dans l'onglet **Analyse** → **Analyse thématique**
2. L'IA regroupe vos codes en 2-4 thèmes émergents
3. Chaque thème propose :
   - Un nom évocateur
   - Une description (2-3 phrases)
   - Les codes liés
   - Un **insight** (phrase de synthèse)

**IA Vérifiable** : vous pouvez **valider** ou **rejeter** chaque thème. Les thèmes validés sont conservés pour votre rapport.

### Analyse de sentiment

1. Sur une transcription → **Sentiment**
2. L'IA retourne :
   - Sentiment : Positif / Négatif / Neutre / Mixte
   - Score : -100 à +100
   - Explication (2-3 phrases)

### Extraction d'entités (NER)

1. Sur un document → **Entités**
2. L'IA extrait automatiquement :
   - 👤 Personnes
   - 📍 Lieux
   - 🏢 Organisations
   - 📅 Dates
   - ✉️ Emails
   - 📞 Téléphones
   - 🔗 URLs

> ⚠️ **Les entités sont extraites par règles NER** (reconnaissance d'entités nommées), pas par un modèle IA génératif. Vérifiez toujours le contexte avant usage.

### Traduction

1. Sur un document/transcription → **Traduire**
2. Choisissez la langue cible (FR, EN, ES, PT, AR)
3. La traduction apparaît en dessous du texte source

### Chat IA contextuel

1. Onglet **Chat** → **Nouvelle conversation**
2. Choisissez le projet concerné
3. Posez des questions sur vos données :
   - *"Quels sont les thèmes récurrents dans les entretiens ?"*
   - *"Résume-moi le document X."*
   - *"Quels codes sont associés aux lieux mentionnés ?"*

Le chat a accès à **tout le contexte du projet** (documents, transcriptions, codes, mémos).

---

## 6. Visualisations

### Nuage de mots

1. Onglet **Analyse** → **Nuage de mots**
2. Les termes les plus fréquents apparaissent en plus grand
3. Cliquez sur un mot → voir les passages correspondants

### Analyse thématique visuelle

1. **Analyse** → **Thèmes**
2. Graphique en barres des thèmes les plus fréquents
3. Exportable en CSV

### Matrice de co-occurrence

1. **Analyse** → **Co-occurrence**
2. Matrice croisée des codes qui apparaissent ensemble
3. Détecte les associations (ex: `Institutions` + `Confiance`)

### Comparaison inter-cas

1. **Analyse** → **Comparaison inter-cas**
2. Compare les codes utilisés entre différents cas (transcriptions)
3. Identifie les thèmes communs et divergents

---

## 7. Collaboration

### Inviter un membre

1. **Paramètres du projet → Membres** → **Inviter**
2. Entrez l'email du collaborateur
3. Choisissez le rôle :
   - **Owner** — contrôle total
   - **Admin** — peut tout modifier sauf supprimer le projet
   - **Member** — peut coder, ajouter des mémos
4. Le collaborateur reçoit un email avec un lien d'invitation

### Édition en temps réel

Sur les documents et mémos :
- **Curseurs en temps réel** — vous voyez qui écrit où
- **Indicateur de frappe** — "X est en train d'écrire"
- **Fil d'activité** — historique des modifications

### Commentaires

1. Sélectionnez un passage dans un document
2. **Ajouter un commentaire**
3. Les autres membres voient votre commentaire et peuvent répondre
4. Les commentaires sont liés à la position exacte dans le texte

### Organisations (plan Institution)

Si votre compte appartient à une **organisation** :
- **Pool IA partagé** — 10 000 actions/mois réparties sur tous les membres
- **Gestion centralisée** — un admin invite, retire, transfère
- **Facturation unique** — une seule facture pour tout le laboratoire

Voir **Paramètres → Organisation** pour gérer les membres et voir l'usage.

---

## 8. Exports

### Export REFI-QDA (.qdpx)

**Le format standard inter-CAQDAS** (compatible NVivo, ATLAS.ti, MAXQDA).

1. Dans un projet → **Exporter REFI-QDA (.qdpx)**
2. Un fichier `.qdpx` est téléchargé
3. Ouvrez-le dans **NVivo, ATLAS.ti ou MAXQDA**

**Contenu du .qdpx** :
- Tous vos codes (avec couleurs, hiérarchie)
- Tous vos segments codés (positions exactes)
- Toutes vos sources (transcriptions + documents)

Voir [REFI-QDA.md](./REFI-QDA.md) pour le guide complet.

### Export CSV des codes

Pour analyse externe (Excel, R, Python) :
1. **Analyse → Exporter CSV**
2. Fichier `analyse_codes_<projectId>.csv`
3. Colonnes : code, fréquence, segments, dates

### Export PDF

Sur n'importe quel mémo ou analyse :
- **Exporter PDF** → génère un PDF mis en page
- Idéal pour intégrer dans un mémoire ou article

### Export Word (TXT)

Sur un document ou une transcription :
- **Exporter Word** → fichier `.docx` (ou `.txt`)

### Export de conversation (Chat)

Pour archiver un échange avec l'IA :
- **Exporter en Markdown** — fichier `.md`
- Le fichier est sauvegardé dans les **Documents du projet**

---

## 9. Travail sur mobile

Ebeno est une **PWA** installable sur mobile.

### Installer sur mobile

1. Ouvrez **ebenoresearch.com** dans Chrome (Android) ou Safari (iOS)
2. Menu → **"Ajouter à l'écran d'accueil"**
3. L'icône apparaît comme une app native

### Travailler hors ligne

- ✅ **Brouillons** (mémos, notes) : sauvegardés localement
- ✅ **Notes de terrain** : mises en file d'attente pour sync
- ✅ **Navigation** : dashboard et projets accessibles
- ❌ **Appels IA** : nécessitent une connexion

### Bonnes pratiques terrain

- **Créez vos notes de terrain** directement dans l'app (pas dans un carnet)
- **Prenez une photo** avec votre téléphone → uploadez dans l'app
- **La position GPS** est capturée automatiquement pour chaque note
- **Synchronisation** au retour du réseau (automatique)

Voir [MOBILE_GUIDE.md](../MOBILE_GUIDE.md) pour plus de détails.

---

## 10. Paramètres du compte

### Activer la 2FA

1. **Paramètres → Sécurité** → **Activer la 2FA**
2. Scannez le QR code avec votre app (Google Authenticator, Authy)
3. Confirmez avec un code
4. Sauvegardez vos **codes de secours** (backup codes)

### Changer de langue

1. **Paramètres → Langue**
2. Choisissez : FR, EN, ES, PT, AR
3. L'interface se met à jour immédiatement

### Gérer votre abonnement

- **Plan actuel** : voir dans **Paramètres → Abonnement**
- **Changer de plan** : passer de Free à Pro (ou Pro à Institution)
- **Télécharger les factures** : disponible dans **Facturation**

### Supprimer votre compte

1. **Paramètres → Compte → Suppression**
2. Délai de grâce : **30 jours** (vous pouvez annuler la suppression pendant cette période)
3. Suppression définitive : toutes vos données sont effacées (documents, codes, projets)

> ⚠️ **Action irréversible** après le délai de grâce. Exportez vos données avant.

---

## 11. Outils de collecte et de recherche

Cette section couvre les modules complémentaires de collecte et de gestion documentaire : sondages, entretiens, notes de terrain et bibliographie.

### 11.1 Sondages

L'onglet **📝 Sondages** vous permet de créer deux types d'instruments :

| Type | Usage | Distribution |
|------|-------|--------------|
| **Questionnaire** | Questions fermées / échelles, N répondants | Lien public (`ebenoresearch.com/survey/...`) |
| **Sondage oral** | Questions posées oralement, réponses saisies manuellement depuis une transcription | Interne, lié à une transcription |

**Créer un sondage** :
1. Dans un projet → onglet **📝 Sondages**
2. **Créer un sondage** → titre, description, statut (Publié / Brouillon)
3. Choisir le type : **Questionnaire** ou **Sondage oral**
4. Ajouter des questions (Texte, Choix multiples, Échelle 1-5)
5. **Créer le sondage**

**Pour un sondage oral** :
- Sélectionner la **transcription associée** au moment de la création
- Saisir les réponses question par question depuis le panneau **Réponses**
- Le bouton **Enregistrer les réponses** sauvegarde la saisie

**Analyser les réponses** :
- Panneau **Réponses collectées** → bouton **Analyser avec l'IA**
- Synthèse : résumé, thèmes récurrents, résultats notables, limites
- Export **CSV** des réponses

> 💡 **Distinction** : un **sondage oral** n'est pas un entretien. Le sondage oral est un instrument structuré (guide de questions) ; l'entretien est un document qualitatif (voir 11.2).

### 11.2 Entretiens

Un **entretien** est un **document qualitatif codable** — typiquement une transcription d'audio. Il a son propre onglet **🎤 Entretiens**, distinct de Sondages.

**Marquer une transcription comme entretien** :
1. Onglet **🎙️ Transcriptions IA**
2. Sur la transcription → bouton **🎤 Marquer entretien**
3. Badge **🎤 Entretien** affiché, la transcription rejoint l'onglet Entretiens

**Éditer les métadonnées d'un entretien** :
1. Onglet **🎤 Entretiens**
2. Sur l'entretien → **Éditer**
3. Renseigner : **Participant**, **Date**, **Durée** (min), **Lieu**
4. **Enregistrer**

**Ouvrir un entretien pour le coder** :
- Depuis l'onglet Entretiens → **Ouvrir le codage** → bascule sur la transcription avec le panneau de codage

**Retirer de la liste** (la transcription reste intacte) :
- Bouton **Retirer** → le document redevient une transcription normale

> 💡 **Bon à savoir** : un entretien se code et s'annote comme n'importe quel document — les codes, mémos et analyses IA fonctionnent sur les entretiens.

### 11.3 Notes de terrain

L'onglet **🌿 Notes de terrain** est un carnet numérique pour vos observations, réflexions et captures de terrain.

**Créer une note** :
1. Onglet **🌿 Notes de terrain** → **+ Nouvelle note**
2. Renseigner : Titre, Contenu, Type (Observation, Réflexion, Photo, Audio, Vidéo, Document, Entretien)
3. Optionnel : géolocalisation via **Mettre à jour la position**
4. Enregistrer

**Vues** :
- **Liste** : toutes les notes du projet
- **Carte** : les notes géolocalisées, affichées sur OpenStreetMap

**Lier une note à un entretien (cross-linking)** :
1. Ouvrir une note → **Modifier**
2. Champ **Entretien lié** → sélectionner un entretien de la liste
3. Enregistrer → badge **🎤 Entretien lié** visible sur la note

**Hors-ligne** :
- Les notes créées sans réseau sont stockées localement et synchronisées au retour de connexion
- Voir section **9. Travail sur mobile** pour les bonnes pratiques terrain

> 💡 **Cross-linking** : lier une note à un entretien crée un lien bidirectionnel exploitable dans les analyses (triangulation notes ↔ entretiens).

### 11.4 Bibliographie

L'onglet **📚 Bibliographie** centralise vos références : ajout manuel, import, recherche en ligne, intégrations.

**Ajouter une référence manuellement** :
- Formulaire en haut de l'onglet (titre, auteurs, année, type, revue, éditeur, DOI, URL)
- **Ajouter**

**Importer un fichier** :
- **BibTeX** (.bib) ou **RIS** (.ris) — glisser-déposer ou sélectionner
- Les entrées sont ajoutées à la bibliographie du projet (déduplication par titre)

**Recherche académique (Semantic Scholar / OpenAlex)** :
1. Champ **Recherche académique (Semantic Scholar)** → saisir une requête
2. **Rechercher** → résultats (titre, auteurs, année, lien source)
3. **Importer les résultats dans le projet** → sélectionner la/les références à ajouter

> ℹ️ **Source** : Semantic Scholar (API gratuite) avec fallback OpenAlex si rate-limited. Google Scholar n'a pas d'API officielle — le scraping est bloqué par Google, d'où ce remplacement.

**Zotero** :
1. Sur **zotero.org/settings/keys** → copier votre **userID numérique** ('Your userID for use in API calls') et créer une clé API avec **'Allow library access'** coché
2. Dans Ebeno → **Intégration Zotero / Mendeley** → renseigner **ID bibliothèque** + **Clé API** + type (utilisateur / groupe)
3. **Synchroniser Zotero** → les items bibliographiques (articles, livres, thèses…) sont importés

> ⚠️ **Notes et pièces jointes** (PDF seuls) ne sont **pas** importés comme références — seuls les items bibliographiques le sont. Le message post-synchronisation détaille combien d'items ont été ignorés (notes, pièces jointes, sans titre, doublons).

**ORCID** :
- Champ **ORCID** (format 0000-0002-XXXX-XXXX) → **Consulter** pour afficher le profil public
- **Lier ORCID** pour associer le compte au projet

**Exporter** :
- **BibTeX**, **APA**, **Chicago**, **MLA** (bouton par référence ou export groupé)

---

## 🆘 Besoin d'aide ?

- 📖 **[FAQ](./FAQ.md)** — questions fréquentes
- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues** : [github.com/jacbene/ebeno-research-core/issues](https://github.com/jacbene/ebeno-research-core/issues)
- 📚 **[INSTALL.md](./INSTALL.md)** — installation self-hosted

---

*Ebeno Research Platform — Made for researchers, by researchers.*

