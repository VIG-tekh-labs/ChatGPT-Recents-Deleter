# ChatGPT Recents Deleter — v0.9.6-beta.1

Extension indépendante VIG-tekh-labs, Chrome/Chromium et Firefox.

[Télécharger le dépôt complet](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/archive/refs/heads/main.zip)

## Utilisation
La langue du navigateur est détectée automatiquement (français ou anglais ; anglais par défaut). Sélectionner le délai (7 jours par défaut), puis analyser. Les conversations de projets et épinglées identifiées sont exclues des propositions. Les dates et appartenances inconnues sont conservées. **Bêta expérimentale : lit les dates de mise à jour explicites si la barre latérale les expose. Les candidats sont cliquables pour vérification et suppression manuelle dans ChatGPT. Pas de suppression automatisée.** L'inventaire visible ne garantit pas une couverture complète des projets ni les dates de dernière activité. Les anciennes dates vérifiées ne servent qu'à un examen manuel.

## Installation
Décompresser dans un dossier permanent hors Téléchargements. Le navigateur doit conserver l’accès à popup.html, popup.js et aux icônes. ERR_FILE_NOT_FOUND nécessite de restaurer le dossier installé ou de charger le nouveau dossier. Chrome : chrome://extensions → Mode développeur → Charger l'extension non empaquetée → dossier chrome. Pour actualiser, sauvegarder et remplacer les fichiers dans le dossier installé puis cliquer sur Actualiser. Firefox : about:debugging#/runtime/this-firefox → Charger un module complémentaire temporaire → firefox/manifest.json. Installation temporaire jusqu'au redémarrage ; signature nécessaire pour une distribution permanente.

Les ZIP historiques dans dist/ sont des versions précédentes. Voir PRIVACY.md et CHANGELOG.md. Projet non officiel. Tests réels Chrome et Firefox encore nécessaires.


Bêta protection projets : tente de déplier les contrôles explicites de la barre latérale et mémorise les identifiants et titres des conversations de projets, y compris les liens de projet présents mais masqués. Couverture partielle ; aucune suppression automatique.
