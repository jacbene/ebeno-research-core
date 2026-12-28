# FAQ — Ebeno Research Platform

**Questions fréquentes** sur l'utilisation, la tarification, la sécurité et le déploiement.

---

## 🎓 Utilisation générale

### Qu'est-ce qu'Ebeno Research Platform ?

Ebeno est une plateforme **CAQDAS** (Computer-Assisted Qualitative Data Analysis Software) conçue pour les chercheurs en Sciences Humaines et Sociales. Elle vous permet de :
- **Coder** des segments dans vos entretiens, documents et notes
- **Analyser** vos données avec des outils assistés par IA
- **Collaborer** en temps réel avec votre équipe
- **Exporter** au format standard REFI-QDA (NVivo, ATLAS.ti)

### À qui s'adresse Ebeno ?

- **Étudiants et doctorants** en SHS (sociologie, anthropologie, sciences politiques, éducation…)
- **Chercheurs** menant des études qualitatives
- **Laboratoires et universités** avec des projets multi-utilisateurs
- **Institutions** avec exigences RGPD strictes (self-hosted)

### Dois-je savoir coder pour utiliser Ebeno ?

**Non.** Ebeno est conçu pour être utilisé **sans aucune compétence technique**. L'installation self-hosted est la seule partie qui demande un administrateur système — et elle se fait en **une seule commande**.

---

## 💰 Tarification

### Ebeno est-il gratuit ?

Oui, avec un **plan gratuit** qui inclut :
- 1 projet actif
- 50 actions IA par mois
- Accès à toutes les fonctionnalités CAQDAS

Pour aller plus loin, les plans payants commencent à **13 $/mois** (Pro) ou une licence annuelle sur devis (Institution).

### Qu'est-ce qu'une "action IA" ?

Une action IA est un appel à un service d'intelligence artificielle :
- 1 résumé de document
- 1 transcription audio
- 1 analyse de sentiment
- 1 suggestion de code
- 1 analyse thématique

Une action IA est **décomptée uniquement en cas de succès**. En cas d'échec, votre crédit est automatiquement remboursé.

### Puis-je annuler à tout moment ?

**Oui.** Vous pouvez annuler votre abonnement depuis votre tableau de bord à tout moment. Le service reste actif jusqu'à la fin de la période payée. Nous offrons également une **garantie satisfait ou remboursé de 14 jours** pour les nouveaux abonnements.

---

## 🔒 Sécurité & données

### Où sont stockées mes données ?

**Cela dépend de l'option choisie :**

| Option | Localisation |
|---|---|
| **SaaS (cloud)** | Serveurs en Europe (Render, Neon) + fournisseurs IA (DeepSeek, OpenAI) |
| **Self-Hosted** | **Uniquement sur votre serveur** (100 % local si Ollama est activé) |

### Mes données sont-elles utilisées pour entraîner l'IA ?

**Non.** Vos données ne sont **jamais** utilisées pour entraîner des modèles. Les appels IA sont éphémères : le texte est envoyé, traité, puis oublié. Voir [DATA_GOVERNANCE.md](./DATA_GOVERNANCE.md) pour la politique complète.

### Ebeno est-il conforme au RGPD ?

**Oui**, et encore plus en self-hosted :
- En **SaaS** : hébergement européen, contrats de sous-traitance avec les fournisseurs IA
- En **Self-Hosted** : vous êtes **seul responsable de traitement**, aucune donnée ne quitte votre serveur (si Ollama + MinIO + Whisper sont activés)

### Les résultats de l'IA sont-ils fiables ?

L'IA est un **outil d'assistance**, pas un oracle. **Chaque résultat IA est marqué** dans Ebeno (badge "Suggéré par IA") et vous pouvez le **valider, rejeter ou modifier**. C'est ce qu'on appelle l'**IA Vérifiable** :
- Chaque suggestion indique sa provenance (Ollama local, DeepSeek cloud, etc.)
- Vous gardez le contrôle final
- Les résultats de l'IA ne sont jamais publiés comme des faits

---

## 🔄 Interopérabilité

### Puis-je importer mes données depuis NVivo ou ATLAS.ti ?

**Oui.** Ebeno supporte le format **REFI-QDA (.qdpx)**, le standard d'échange entre logiciels CAQDAS. Vous pouvez :
- **Exporter** votre projet Ebeno → NVivo/ATLAS.ti/MAXQDA
- **Importer** un fichier `.qdpx` depuis NVivo/ATLAS.ti → Ebeno

Voir [REFI-QDA.md](./REFI-QDA.md) pour le guide complet.

### Que se passe-t-il si je quitte Ebeno ?

Vous **restez propriétaire de vos données**. Vous pouvez exporter à tout moment :
- Le projet complet au format `.qdpx` (compatible NVivo/ATLAS.ti)
- Les transcriptions en TXT
- Les analyses en PDF/Word/CSV

**Aucun enfermement propriétaire.**

---

## 📱 Utilisation

### Ebeno fonctionne-t-il sur mobile ?

**Oui.** Ebeno est une **PWA** (Progressive Web App) :
- Installable sur l'écran d'accueil (iOS, Android)
- Fonctionne hors ligne (brouillons auto, notes de terrain)
- Interface adaptée aux petits écrans

Voir [MOBILE_GUIDE.md](./MOBILE_GUIDE.md) pour les bonnes pratiques.

### Puis-je travailler hors ligne ?

**Partiellement.** En cas de coupure réseau :
- ✅ Vos brouillons (mémos, notes de terrain, code) sont **automatiquement sauvegardés localement**
- ✅ Les notes de terrain peuvent être **mises en file d'attente** pour sync au retour du réseau
- ❌ Les appels IA nécessitent une connexion

---

## 🖥️ Self-Hosted

### Quels sont les prérequis matériels ?

| Configuration | Utilisateurs simultanés | RAM | CPU | Disque |
|---|---|---|---|---|
| Minimale | 1-5 | 8 GB | 4 cœurs | 30 GB |
| **Recommandée** | 5-20 | 16 GB | 8 cœurs | 60 GB |
| Production | 20-50 | 32 GB | 16 cœurs | 120 GB |

⚠️ **Le CPU est le facteur limitant pour Ollama**. Un GPU NVIDIA (RTX 3090, A10) est recommandé pour des performances optimales.

### Puis-je installer Ebeno sur un serveur existant ?

**Oui**, à condition que :
- Docker et Docker Compose soient installés
- Les ports 80 et 443 soient libres (pour Caddy + HTTPS)
- Vous ayez un nom de domaine pointant vers le serveur

### Comment se passe la mise à jour ?

Une seule commande :

```bash
./update.sh
```

Le script fait automatiquement :

- ✅ Backup de la base de données
- ✅ Pull de la dernière version
- ✅ Rebuild des conteneurs
- ✅ Health check
- ✅ Rollback automatique en cas d'échec

Voir [UPDATE.md](./UPDATE.md).

### Puis-je désactiver l'IA locale (Ollama) ?

Oui. Si votre serveur est trop lent, éditez `backend/.env` :

```env
OLLAMA_URL=
```

Puis `docker compose restart backend`. Les services IA basculent sur DeepSeek/OpenAI (cloud).

### Comment sauvegarder mes données ?

Le script `update.sh` crée automatiquement un backup avant chaque mise à jour. Pour un backup manuel :

```bash
docker compose exec -T db pg_dump -U ebeno ebeno_db | gzip > backup-$(date +%Y%m%d).sql.gz
```

Voir [INSTALL.md](./INSTALL.md) pour la restauration.

---

## 🆘 Support

### Comment contacter le support ?

- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues GitHub** : github.com/jacbene/ebeno-research-core/issues
- 📖 **Documentation** : docs.ebenoresearch.com

Délais de réponse :

- **Plan Free** : 48h ouvrées (email)
- **Plan Pro** : 24h ouvrées (email)
- **Plan Institution** : support prioritaire (8h ouvrées)

### Puis-je demander une fonctionnalité ?

Oui ! Ouvrez une issue sur GitHub avec le label `enhancement`. Nous priorisons les demandes selon la fréquence et la valeur pour la communauté.

---

Vous ne trouvez pas votre réponse ? → contact@ebenoresearch.com
