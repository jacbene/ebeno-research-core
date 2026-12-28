# Interopérabilité REFI-QDA

**Vos données ne sont pas prisonnières. Exportez-les vers NVivo, ATLAS.ti ou MAXQDA en un clic.**

---

## Qu'est-ce que REFI-QDA ?

**REFI-QDA** (Reflective Interoperability for Qualitative Data Analysis) est le standard ouvert d'échange entre logiciels CAQDAS. Il a été développé par le **Rotterdam Exchange Format Initiative (REFI)**.

Le format de fichier est **`.qdpx`** (un fichier ZIP contenant un XML `project.qde` + les sources texte).

### Logiciels compatibles

| Logiciel | Import `.qdpx` | Export `.qdpx` |
|---|---|---|
| **Ebeno** | ✅ | ✅ |
| **NVivo 14+** | ✅ | ✅ |
| **ATLAS.ti 23+** | ✅ | ✅ |
| **MAXQDA 2024+** | ✅ | ✅ |
| **Dedoose** | ⚠️ partiel | ⚠️ partiel |
| **QDA Miner** | ✅ | ✅ |

---

## Exporter depuis Ebeno

### En 3 clics

1. Ouvrez votre projet
2. Menu **⋯** → **Exporter REFI-QDA (.qdpx)**
3. Le fichier `projet-ebeno-<timestamp>.qdpx` se télécharge

### Ce qui est exporté

| Élément | Inclus | Notes |
|---|---|---|
| **Codes** | ✅ | Nom, couleur, description, hiérarchie |
| **Segments codés** | ✅ | Position exacte (start/end) dans chaque source |
| **Transcriptions** | ✅ | Texte complet |
| **Documents** | ✅ | Texte extrait (PDF, DOCX) |
| **Mémos** | ⚠️ | Exportés comme `TextSource` (pas de mémo natif REFI) |
| **Entités (NER)** | ❌ | Non standard REFI — à exporter séparément en CSV |

### Structure du .qdpx

```
projet-ebeno-xxx.qdpx
├── project.qde                    (XML conforme REFI-QDA 1.0)
└── Sources/
    ├── transcription-xxx.txt
    ├── transcription-yyy.txt
    ├── file-xxx.txt
    └── file-yyy.txt
```

---

## Importer dans NVivo

1. Ouvrez NVivo
2. **File → Import → REFI-QDA Project**
3. Sélectionnez votre `.qdpx`
4. NVivo crée un nouveau projet avec :
   - Tous vos codes
   - Tous vos segments codés
   - Toutes vos sources
   - La hiérarchie des codes

> ⏱️ **Comptez 30 secondes à 2 minutes** selon la taille du projet.

---

## Importer dans ATLAS.ti

1. Ouvrez ATLAS.ti
2. **File → Import → REFI-QDA Project**
3. Sélectionnez votre `.qdpx`
4. ATLAS.ti crée un nouveau projet avec :
   - Codes et sous-codes
   - Citations (segments codés)
   - Documents

---

## Importer dans MAXQDA

1. Ouvrez MAXQDA
2. **Project → Import → REFI-QDA Project**
3. Sélectionnez votre `.qdpx`
4. MAXQDA crée un nouveau projet.

---

## Importer vers Ebeno (depuis NVivo/ATLAS.ti)

**Le chemin inverse fonctionne aussi.**

1. Dans NVivo/ATLAS.ti → **Export → REFI-QDA Project**
2. Vous obtenez un fichier `.qdpx`
3. Dans Ebeno → **Importer REFI-QDA**
4. Sélectionnez le `.qdpx`

### Résolution des conflits

Si les codes existent déjà dans Ebeno :
- **Par nom** — si un code porte le même nom, il est **fusionné** (pas de doublon)
- **Par source** — si une transcription existe déjà, elle est **réutilisée**
- **Segments** — les nouveaux segments sont ajoutés

> 💡 **Conseil** : importez dans un **projet vide** pour un résultat propre. Pour fusionner avec un projet existant, vérifiez les codes avant/après.

---

## Cas d'usage

### 1. Migration depuis NVivo

Vous utilisez NVivo depuis 5 ans, vous voulez essayer Ebeno :
1. Exportez votre projet NVivo en `.qdpx`
2. Importez-le dans Ebeno
3. Retrouvez tous vos codes, segments et sources
4. Testez Ebeno (IA, mobile, collaboration)
5. Si convaincu → continuez dans Ebeno
6. Si non → ré-exportez vers NVivo (aucune perte)

### 2. Travail collaboratif multi-outils

Vous êtes 3 chercheurs :
- **Chercheur A** utilise NVivo
- **Chercheur B** utilise ATLAS.ti
- **Chercheur C** utilise Ebeno

Chacun travaille sur sa partie, puis **échange les `.qdpx`** pour consolider l'analyse finale.

### 3. Archivage académique

Pour un dépôt de thèse (HAL, Zenodo, Theses.fr) :
1. Exportez votre projet Ebeno en `.qdpx`
2. Déposez le `.qdpx` à côté de la thèse
3. N'importe quel lecteur peut rouvrir votre analyse dans NVivo/ATLAS.ti

---

## Limitations connues

| Limitation | Impact | Contournement |
|---|---|---|
| **Mémos natifs** | Les mémos Ebeno ne sont pas importables dans NVivo comme mémos (importés comme sources) | Exporter aussi en PDF/Word |
| **Entités NER** | Non standard REFI | Export CSV séparé |
| **Positions non-ASCII** | Certains caractères spéciaux (emoji, CJK) peuvent décaler les positions | Utiliser des textes en UTF-8 simple |
| **Couleurs** | Format `#RRGGBB` requis — normalisé automatiquement | — |

---

## Vérifier votre fichier `.qdpx`

Un `.qdpx` est un **ZIP** standard. Pour l'inspecter :

```bash
# Renommer en .zip
mv projet.qdpx projet.zip

# Lister le contenu
unzip -l projet.zip

# Extraire le XML pour inspection
unzip projet.zip project.qde
cat project.qde | head -50
```

Le fichier `project.qde` doit commencer par :

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Project xmlns="urn:QDA-XML:project:1.0" name="...">
  <CodeBook>
    <Codes>
      <Code guid="..." name="Institutions" color="#4A6CF7">
```

Si le fichier est vide ou mal formé → le problème est survenu pendant l'export. Contactez le support.

---

## Support

- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues** : github.com/jacbene/ebeno-research-core/issues
- 📖 **USER_GUIDE.md** — guide complet d'utilisation
