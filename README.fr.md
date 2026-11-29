# ChatGPT Recents Guard — Guide français

**Extension pour Chrome, Chromium et Firefox**  
Éditeur : **VIG-tekh-labs** · Version **0.6.3**

## Fonctionnalités

- Inventaire des conversations visibles dans la barre latérale.
- Protection des identifiants détectés dans les projets ou conversations épinglées.
- Filtrage selon un nombre de jours d'inactivité choisi par l'utilisateur.
- Enregistrement manuel des **dates de dernière activité vérifiées**.
- Export d'un rapport JSON local.

**Cette version est en lecture seule. Elle ne supprime et n'archive aucune conversation.**

Une conversation présente dans « Recents » peut également appartenir à un projet. Une conversation absente de « Pinned » n'est pas nécessairement indépendante des projets. Les cas incertains restent exclus du nettoyage.

## Installer sous Chrome / Chromium

1. Ouvrir `chrome://extensions`.
2. Activer le **Mode développeur**.
3. Cliquer sur **Charger l'extension non empaquetée**.
4. Choisir le dossier `chrome/`.

## Installer sous Firefox

1. Ouvrir `about:debugging#/runtime/this-firefox`.
2. Cliquer sur **Charger un module complémentaire temporaire**.
3. Sélectionner `firefox/manifest.json`.

Cette installation Firefox est temporaire, jusqu'au prochain redémarrage. Une distribution permanente requiert une procédure de signature et de distribution adaptée.

## Utilisation

1. Ouvrir le site de conversation et afficher les rubriques de la barre latérale.
2. Afficher les discussions des projets et les épinglés ; enregistrer les protections visibles.
3. Afficher les récents et lancer l'analyse.
4. Choisir le nombre de jours d'inactivité.
5. N'indiquer que des dates de dernière activité vérifiées ; examiner le rapport avant toute décision.

Le scanner peut ne voir qu'une partie des discussions. Un inventaire vide ne signifie pas que le compte ne contient aucune discussion.

## Confidentialité

Les données relevées restent dans le stockage local de l'extension. Le rapport JSON exporté peut contenir des titres et identifiants confidentiels. Consultez [PRIVACY.md](PRIVACY.md).

## Statut

Contrôles de syntaxe et d'archive effectués. Les essais fonctionnels dans les deux navigateurs restent à réaliser.

**Extension indépendante et non officielle. Aucun lien avec OpenAI.**

Copyright © 2026 VIG-tekh-labs. Aucune licence de réutilisation ouverte n'est accordée dans ce paquet.
