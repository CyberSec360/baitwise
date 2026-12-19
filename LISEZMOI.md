# Baitwise : version 100 % gratuite

Cette version ne coûte rien :
- **Pas d'IA payante.** La détection se fait avec des règles, directement sur le téléphone.
- **Hébergement gratuit** avec GitHub et Vercel.
- **Rien n'est envoyé nulle part.** Les messages restent sur le téléphone.

Les gens ouvrent votre lien et installent l'appli depuis Chrome, sans passer par le Play Store.

**16 langues :** English, Español, Français, العربية, Português, Deutsch, Italiano, Русский, Türkçe, فارسی, हिन्दी, اردو, Bahasa Indonesia, Tagalog, 中文 et 日本語. L'appli prend automatiquement la langue du téléphone, et on peut la changer dans **Paramètres** (icône engrenage ⚙).

**Paramètres :**
- langue
- thème (automatique, clair ou sombre)
- taille du texte (grande, pour les parents)
- sensibilité (normale ou stricte)
- vérification automatique des messages partagés
- afficher ou masquer les exemples
- installer l'appli
- inviter des amis
- nous contacter
- confidentialité
- remise à zéro des compteurs

---

## Étape A : créer un compte GitHub (5 min)

1. Allez sur **github.com** et cliquez sur **Sign up**.
2. Utilisez baitwise.help@gmail.com et choisissez un nom d'utilisateur.
3. Confirmez votre email.

## Étape B : mettre les fichiers sur GitHub (5 min)

1. Décompressez **Baitwise-gratuit.zip** sur votre ordinateur (clic droit, puis « Extraire tout »).
2. Sur GitHub, cliquez sur **+** (en haut à droite), puis sur **New repository**.
3. Nom : `baitwise`. Choisissez **Public**, puis cliquez sur **Create repository**.
4. Cliquez sur le lien **uploading an existing file**.
5. Ouvrez le dossier `baitwise-free` et glissez **tout son contenu** dans la page : le dossier `public`, `vercel.json` et les autres fichiers.
6. Cliquez sur **Commit changes**.

## Étape C : mettre l'appli en ligne avec Vercel (5 min)

1. Allez sur **vercel.com**, cliquez sur **Sign up**, puis sur **Continue with GitHub**.
2. Cliquez sur **Add New…**, puis **Project**. À côté de `baitwise`, cliquez sur **Import**.
3. Ne changez rien, cliquez sur **Deploy**.
4. Après environ une minute, vous obtenez une adresse comme `https://baitwise-xxxx.vercel.app`. **C'est votre appli !**

## Étape D : tester sur votre téléphone (5 min)

1. Ouvrez votre adresse dans **Chrome** sur votre téléphone.
2. Touchez un exemple, par exemple « Fake delivery fee ». Le score doit s'afficher.
3. Ouvrez le menu de Chrome (⋮), puis touchez **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
4. Ouvrez un SMS, touchez **Partager**, puis choisissez **Baitwise**. Le message est vérifié tout seul.

## Étape E : la faire connaître (gratuit)

- Envoyez le lien à votre famille, à vos collègues et à vos étudiants.
- Publiez-le sur WhatsApp, LinkedIn et Instagram, avec une capture d'écran d'une arnaque détectée.
- Le bouton **Share warning** de l'appli permet à chacun de partager l'alerte, avec votre lien.

---

## Plus tard (si vous le voulez)

- **Google Play** demande 25 $US, une seule fois. Les textes et images pour la fiche sont dans le dossier `store`.
- **L'IA** peut être ajoutée plus tard pour une détection plus intelligente et la lecture des captures d'écran. La version complète avec IA est dans le premier zip (Baitwise-app.zip).

## Ajouter ou corriger une langue

- **Textes de l'appli :** un fichier par langue dans `public/lang/` (par exemple `fr.js`). Pour ajouter une langue, copiez `en.js`, traduisez-le, puis ajoutez la langue dans la liste `LANGS` de `public/app.js` et dans `public/sw.js`.
- **Mots-clés d'arnaque :** dans `public/rules.js`, une ligne par langue pour chaque type d'arnaque.
- **Conseil :** faites relire les traductions par une personne dont c'est la langue maternelle, surtout pour les langues que vous ne parlez pas.

## Modifier l'appli

Changez un fichier sur GitHub (bouton crayon ✏️, puis **Commit changes**). Vercel met l'appli à jour tout seul en une minute.
Si vous modifiez un fichier du dossier `public`, augmentez aussi le numéro de version dans `public/sw.js` (par exemple `baitwise-v2` → `baitwise-v3`). Ainsi, les téléphones récupèrent la nouvelle version.
