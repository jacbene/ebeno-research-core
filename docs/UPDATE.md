# Mises à jour — Ebeno Research Platform

**Comment mettre à jour votre instance Self-Hosted en une commande.**

---

## Mise à jour en 1 commande

```bash
cd /chemin/vers/ebeno-research-enterprise
./update.sh
```

C'est tout. Le script fait 6 choses automatiquement :

| Étape | Ce qui se passe |
|---|---|
| 1 | Vérifications (Docker, Git, .env présent) |
| 2 | Confirmation (y/N) |
| 3 | Backup DB (`./backups/db-YYYYMMDD-HHMMSS.sql.gz`) |
| 4 | Pull du tag cible (dernier tag par défaut) |
| 5 | Rebuild des conteneurs (`docker compose up -d --build`) |
| 6 | Health check (60s max) + rollback auto si échec |

### Options

**Mettre à jour vers une version spécifique**

```bash
./update.sh v3.6.0-ai-provenance
```

**Voir les versions disponibles**

```bash
git tag -l | tail -20
```

**Mettre à jour sans confirmation interactive**

```bash
echo "y" | ./update.sh
```

---

## Ce que le script fait en cas de succès

```
✅ Backup créé : ./backups/db-20261214-153000.sql.gz (2.4M)
✅ Code mis à jour vers v3.7.0
✅ Conteneurs rebuildés
✅ Health check OK
🎉 Mise à jour réussie !
   Version : v3.6.0 → v3.7.0
   Backup  : ./backups/db-20261214-153000.sql.gz
```

---

## En cas d'échec (rollback automatique)

Si le health check échoue, le script restaure automatiquement la version précédente :

```
❌ Health check échoué. ROLLBACK vers v3.6.0...
⚠️  Rollback terminé. Vérifiez manuellement :
   - DB : le backup reste disponible dans ./backups/db-...sql.gz
   - Logs : docker compose logs --tail 100 backend
```

### Restaurer manuellement la base de données

Si nécessaire :

```bash
gunzip < backups/db-20261214-153000.sql.gz | \
  docker compose exec -T db psql -U ebeno ebeno_db
```

---

## Sauvegardes

### Où sont les backups ?

Dans `./backups/` à la racine du projet.

### Nettoyer les vieux backups

```bash
# Supprimer les backups de plus de 30 jours
find ./backups -name "*.sql.gz" -mtime +30 -delete
```

### Automatiser le nettoyage (cron)

```bash
sudo crontab -e
```

Ajouter :

```cron
0 4 * * * cd /opt/ebeno-research-enterprise && find ./backups -name "*.sql.gz" -mtime +30 -delete
```

---

## Vérifier la version actuelle

```bash
# Version installée (via le tag Git)
git describe --tags --abbrev=0

# Version dans la DB (dernière migration appliquée)
docker compose exec backend npx knex migrate:status | tail -5
```

---

## Mise à jour manuelle (sans update.sh)

En cas de problème avec le script :

```bash
# 1. Backup DB
docker compose exec -T db pg_dump -U ebeno ebeno_db | gzip > backup-manuel-$(date +%Y%m%d).sql.gz

# 2. Pull
git fetch --tags
git checkout v3.7.0

# 3. Rebuild
docker compose up -d --build

# 4. Vérifier
curl http://localhost:5001/api/health
```

---

## Notification de mise à jour disponible

Depuis l'interface admin (Panel Admin → Système), Ebeno vérifie automatiquement :

```
✅ Version 3.7.0 — À jour
```

ou

```
⚠️ Version 3.8.0 disponible
   Version actuelle : 3.7.0
   [Mettre à jour] → ./update.sh
```

La vérification interroge GitHub Releases toutes les 24h (cache local).

---

## Que se passe-t-il pendant la mise à jour ?

| Service | Impact |
|---|---|
| Backend | ~30 secondes d'indisponibilité (redémarrage) |
| Frontend | ~30 secondes d'indisponibilité |
| Base de données | ✅ Jamais arrêtée (les migrations se font à chaud) |
| Ollama | ⚠️ Redémarre (si l'image a changé) — 30-60s |
| Utilisateurs connectés | 🔌 Reconnectés automatiquement (WebSocket) |

**Recommandation** : faites les mises à jour hors heures ouvrées si vous avez des utilisateurs actifs.

---

## Rollback vers une version antérieure

```bash
./update.sh v3.6.0-ai-provenance
```

Le script détecte que le tag cible est plus ancien, demande confirmation, fait le backup, pull le tag, rebuild.

⚠️ **Les migrations DB ne sont pas réversibles automatiquement.** En cas de rollback après une migration majeure, restaurez le backup DB correspondant.

---

## Support

- 📧 **Email** : contact@ebenoresearch.com
- 🐛 **Issues** : github.com/jacbene/ebeno-research-core/issues
- 📖 **INSTALL.md** — installation initiale
