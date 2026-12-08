import os
import re

# Dictionnaire des remplacements (du plus long au plus court pour éviter les conflits)
replacements = [
    # 1. Chaînes déjà complètes mais avec des fautes ou des variantes
    (r'\bEbeno Research Platform\b', 'Ebeno Research Platform'), # Sécurité
    (r'\bEbeno Research\b(?! Platform)', 'Ebeno Research Platform'),
    (r'\bEbeno Cloud\b(?! Platform)', 'Ebeno Research Platform Cloud'),
    (r'\bEbeno Admin\b(?! Platform)', 'Ebeno Research Platform Admin'),
    (r'\bEbeno API\b(?! Platform)', 'Ebeno Research Platform API'),
    (r'\bEbeno Pro\b(?! Platform)', 'Ebeno Research Platform Pro'),
    
    # 2. Expressions spécifiques (Textes UI, Emails, Docs)
    (r'\bplateforme Ebeno\b', 'plateforme Ebeno Research Platform'),
    (r'\bservice Ebeno\b', 'service Ebeno Research Platform'),
    (r'\bcompte Ebeno\b', 'compte Ebeno Research Platform'),
    (r'\bhéberger Ebeno\b', 'héberger Ebeno Research Platform'),
    (r'\bProjet Ebeno\b', 'Projet Ebeno Research Platform'),
    (r'\bdéployant Ebeno\b', 'déployant Ebeno Research Platform'),
    (r'\bdépôt Ebeno\b', 'dépôt Ebeno Research Platform'),
    (r'\bEbeno est une\b', 'Ebeno Research Platform est une'),
    (r'\bEbeno stocke\b', 'Ebeno Research Platform stocke'),
    (r'\bicône Ebeno\b', 'icône Ebeno Research Platform'),
    (r'\bEbeno fonctionne\b', 'Ebeno Research Platform fonctionne'),
    (r'\bEbeno affiche\b', 'Ebeno Research Platform affiche'),
    (r'\bEbeno présente\b', 'Ebeno Research Platform présente'),
    (r'\bEbeno combine\b', 'Ebeno Research Platform combine'),
    (r"\bEbeno s'adapte\b", "Ebeno Research Platform s'adapte"),
    (r'\bchoisissent Ebeno\b', 'choisissent Ebeno Research Platform'),
    (r'\bConnectez Ebeno\b', 'Connectez Ebeno Research Platform'),
    (r'\bConnecter Ebeno\b', 'Connecter Ebeno Research Platform'),
    (r'\bWelcome to Ebeno!\b', 'Welcome to Ebeno Research Platform!'),
    (r'\bBem-vindo ao Ebeno!\b', 'Bem-vindo ao Ebeno Research Platform!'),
    (r'\b¡Bienvenido a Ebeno!\b', '¡Bienvenido a Ebeno Research Platform!'),
    (r'\bEbeno account deletion\b', 'Ebeno Research Platform account deletion'),
    (r'\bEliminación de cuenta Ebeno\b', 'Eliminación de cuenta Ebeno Research Platform'),
    (r'\bExclusão de conta Ebeno\b', 'Exclusão de conta Ebeno Research Platform'),
    
    # 3. Termes techniques
    (r'\bEbenoResearch\b', 'Ebeno-Research-Platform'),
    (r'\bX-Ebeno-Event\b', 'X-Ebeno-Research-Platform-Event'),
    (r'\bX-Ebeno-Signature\b', 'X-Ebeno-Research-Platform-Signature'),
]

# Expressions à ignorer (fichiers de config, node_modules, etc.)
IGNORE_DIRS = {'.git', 'node_modules', 'dist', 'build', '.expo', '.next'}
IGNORE_FILES = {'BRAND_NAMING.md', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'}
VALID_EXTENSIONS = {'.ts', '.tsx', '.md', '.json', '.html'}

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        original_content = content
        for pattern, replacement in replacements:
            content = re.sub(pattern, replacement, content)
            
        # 4. Remplacement générique de "Ebeno" seul (à la fin, pour ne pas tout casser)
        # On remplace "Ebeno" qui n'est pas suivi de " Research", " Cloud", " Platform", etc.
        content = re.sub(r'\bEbeno\b(?! Research| Cloud| Platform| Admin| API| Pro| Event| Signature|Research)', 'Ebeno Research Platform', content)

        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Mis à jour : {filepath}")
            return True
    except Exception as e:
        print(f"❌ Erreur sur {filepath} : {e}")
    return False

def main():
    modified_count = 0
    for root, dirs, files in os.walk('.'):
        # Ignorer les dossiers
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
        
        for file in files:
            if file in IGNORE_FILES:
                continue
                
            ext = os.path.splitext(file)[1]
            if ext not in VALID_EXTENSIONS:
                continue
                
            filepath = os.path.join(root, file)
            if process_file(filepath):
                modified_count += 1

    print(f"\n🎉 Terminé ! {modified_count} fichiers mis à jour.")

if __name__ == '__main__':
    main()
