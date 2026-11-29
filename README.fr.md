# ChatGPT Recents Deleter — Guide français

**Version 0.7.1 pour Chrome, Chromium et Firefox — VIG-tekh-labs**

**Attention : cette version fonctionne en lecture seule. Elle ne supprime pas encore les conversations.** Un chat des Recents peut également appartenir à un projet. L'extension ne dispose pas d'une preuve fiable permettant de le supprimer automatiquement sans risque.

## Téléchargements — v0.7.1

**Tout-en-un (Chrome + Firefox)** : [Télécharger le ZIP complet](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/ChatGPT-Recents-Deleter-COMPLET-Chrome-Firefox-v0.7.1.zip).

- [Chrome / Chromium v0.7.1](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/chatgpt-recents-guard-chrome-v0.7.1.zip)
- [Firefox v0.7.1](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/chatgpt-recents-guard-firefox-v0.7.1.zip)

Le ZIP complet contient les deux dossiers séparés `Chrome/` et `Firefox/` et un fichier `LIRE_EN_PREMIER.txt`. Pour l'installation hors store, décompresse-le puis suis ce guide.

**Attention : pas de suppression de conversations dans cette version.** Elle sert à l'inventaire manuel, sans modifier les discussions.

Dans GitHub, les archives sont conservées dans [`dist/`](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/tree/main/dist). Les sources se trouvent dans `chrome/` et `firefox/`.

## Fonctions

- Analyse des **liens de conversations visibles** sur la page ChatGPT active.
- Mémorisation des conversations épinglées et des conversations de projets identifiées.
- Association d'une URL de projet et d'une URL normale appartenant à la **même conversation**, selon son identifiant.
- Saisie manuelle d'une date de dernière activité vérifiée.
- Filtre 7, 14, 30, 60, 90, 180 jours ou durée personnalisée ; résultat **à examiner manuellement**.
- Export JSON local, interface bilingue.

Une barre latérale fermée ou une section non affichée peut donner un inventaire incomplet. Aucune conclusion de sécurité n'est tirée d'une absence de résultat. Les messages des conversations ne sont pas lus.

## Mise à jour Chrome / Chromium sans Chrome Web Store

1. Décompresse le fichier `chatgpt-recents-guard-chrome-v0.7.1.zip`.
2. Ouvre `chrome://extensions` et active le **Mode développeur**.
3. **Pour conserver l'inventaire existant :** sauvegarde d'abord le dossier où la version précédente est installée, puis remplace les fichiers de ce même dossier par les nouveaux fichiers. Clique sur **Actualiser** (la flèche circulaire) sur la carte de l'extension.
4. Pour une nouvelle installation, clique sur **Charger l'extension non empaquetée** et sélectionne le dossier décompressé qui contient directement `manifest.json`.
5. L'icône peut être cachée : clique sur le **puzzle des extensions** près de la barre d'adresse, puis sur l'**épingle** à côté de Recents Guard.
6. Ouvre `https://chatgpt.com/`, affiche la barre latérale et utilise **Analyser les conversations visibles**.

**Important :** ne sélectionne pas le ZIP dans « Charger l'extension non empaquetée ». La suppression de l'ancienne extension avant la mise à jour peut faire perdre les données locales de cette extension.

## Mise à jour Firefox hors catalogue Mozilla

1. Décompresse `chatgpt-recents-guard-firefox-v0.7.1.zip`.
2. Ouvre `about:debugging#/runtime/this-firefox`.
3. Clique sur **Charger un module complémentaire temporaire** et sélectionne **`manifest.json`** dans le dossier Firefox.
4. Si la version précédente est encore chargée depuis ce même dossier, remplace ses fichiers puis utilise **Recharger** dans `about:debugging`.
5. L'icône se retrouve dans le menu des extensions (puzzle) ; selon la version de Firefox, choisis **Épingler à la barre d'outils**.

**Limite Firefox :** une extension temporaire est déchargée au redémarrage. Pour une installation permanente ordinaire, elle doit être signée par Mozilla.

## État des tests

Manifeste, icônes, syntaxe JS et test Chromium sur page fictive : contrôlés. L'analyse sur la vraie interface ChatGPT et le fonctionnement sur Firefox doivent encore être validés sur l'appareil de l'utilisateur.

Projet indépendant et non officiel, sans affiliation à OpenAI. © 2026 VIG-tekh-labs.
