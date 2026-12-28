# Installation — Ebeno Research Platform

Deux façons d'utiliser Ebeno Research Platform :

| Option | Pour qui | Temps | Coût |
|---|---|---|---|
| **SaaS (cloud)** | Chercheurs, doctorants | 30 secondes | Gratuit / Pro dès 13 $/mois |
| **Self-Hosted** | Universités, laboratoires | 5-15 minutes | Licence annuelle sur devis |

---

## Option 1 — SaaS (cloud)

**Le plus simple : rien à installer.**

1. Ouvrez **[ebenoresearch.com](https://ebenoresearch.com)**
2. Cliquez sur **S'inscrire**
3. C'est prêt.

### Ce que vous obtenez

- Toutes les fonctionnalités (codage, IA, transcription, exports)
- Plan gratuit : 1 projet, 50 actions IA/mois
- Plan Pro : projets illimités, 2 000 actions IA/mois
- Mises à jour automatiques
- Compatible mobile (PWA installable)

---

## Option 2 — Self-Hosted (sur votre serveur)

**Pour les universités, laboratoires et institutions** avec exigences de souveraineté (RGPD strict, données locales).

### Prérequis

| Composant | Minimum | Recommandé |
|---|---|---|
| CPU | 4 cœurs | 8 cœurs |
| RAM | 16 GB | 32 GB |
| Disque | 60 GB | 120 GB |
| OS | Ubuntu 22.04+ / Debian 12+ | Ubuntu 24.04 |
| Docker | 24+ | Dernière version |
| Docker Compose | 2.20+ | Dernière version |

> ⚠️ **Le CPU est le facteur limitant pour Ollama** (IA locale). Sans GPU, comptez 5-30 secondes par réponse. Pour des performances optimales, un GPU NVIDIA (RTX 3090, A10) est recommandé.

### Installation en 1 commande

```bash
git clone https://github.com/jacbene/ebeno-research-enterprise.git
cd ebeno-research-enterprise
chmod +x install.sh
./install.sh
```

Le script vous demande 2 informations :

- **Nom de domaine** (ex : `ebeno.mon-universite.fr`) — l'enregistrement DNS doit déjà pointer vers votre serveur
- **Email administrateur** (pour SSL Let's Encrypt)

Il génère ensuite automatiquement :

- Les secrets (DB, JWT, MinIO, GlitchTip) — mots de passe forts et uniques
- Le fichier `.env`
- Le `Caddyfile` (reverse proxy + HTTPS automatique)
- Lance les 14 services Docker

⏱️ Le téléchargement du modèle IA (Llama 3.1 ~4.7 Go) prend 5-15 minutes selon votre connexion.

### Après installation

1. **Créer votre compte admin** — ouvrez `https://votre-domaine.fr` et cliquez sur **S'inscrire**
2. **Activer votre licence** (si Enterprise) — Panel Admin > 🔑 Licence Enterprise → collez le jeton fourni par Ebeno
3. **Tester** — créez un projet, importez un document, essayez le codage

### Vérification

```bash
# Vérifier que tous les services tournent
docker compose ps
# Attendu : db, backend, frontend, caddy, ollama, minio, whisper, mailpit, glitchtip-* → "Up" ou "healthy"

# Vérifier que l'API répond
curl https://votre-domaine.fr/api/health
# Attendu : {"status":"ok",...}

# Vérifier que MinIO fonctionne
docker compose logs backend | grep -i minio
# Attendu : ✅ [minio] Upload OK (après un premier upload)
```

### Mises à jour

```bash
# Depuis le dossier du projet
./update.sh
```

Le script fait automatiquement :

- ✅ Backup de la base de données
- ✅ Pull de la dernière version
- ✅ Rebuild des conteneurs
- ✅ Health check
- ✅ Rollback automatique en cas d'échec

Voir [UPDATE.md](./UPDATE.md) pour plus de détails.

### Désactiver Ollama (mode cloud si serveur lent)

Éditez `backend/.env` :

```env
OLLAMA_URL=
```

Puis redémarrez :

```bash
docker compose restart backend
```

### Documentation complète

| Fichier | Contenu |
|---|---|
| [USER_GUIDE.md](./USER_GUIDE.md) | Guide complet d’utilisation |
| [UPDATE.md](./UPDATE.md) | Mises à jour et rollback |
| [FAQ.md](./FAQ.md) | Questions fréquentes |
| [REFI-QDA.md](./REFI-QDA.md) | Interopérabilité NVivo/ATLAS.ti |

### Besoin d'aide ?

- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues** : github.com/jacbene/ebeno-research-core/issues
- 📖 **FAQ** : [FAQ.md](./FAQ.md)
