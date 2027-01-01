<!-- Skill: project-status-report (fr). Input: examples/inputs/meeting-raw-notes.md. Written by Claude in a Claude Code session on 2027-01-01, following skills-i18n/fr/project-status-report/SKILL.md. NOT reviewed by a native speaker: treat the language as a draft. -->

# Point d'avancement : refonte du tunnel de paiement

**Date :** 19 mars · **État général :** orange, échéance menacée

## En bref

La date de lancement du 6 avril ne sera pas tenue. Le 20 avril a été évoqué ; il dépend de la signature du contrat avec le fournisseur de recherche par code postal, entre les mains du service juridique depuis deux semaines.

## Réalisé

- Le nouveau formulaire d'adresse est terminé, derrière un drapeau de fonctionnalité.
- La maquette du paiement invité (version 3) est prête : une page au lieu de trois.
- Décision prise : le paiement invité sort sans les cartes enregistrées, qui viendront ensuite.

## Risques et blocages

| Sujet | Conséquence | Responsable |
|---|---|---|
| Contrat du fournisseur non signé | Bloque le lancement | Service juridique ; relance : Imani |
| Détail des taxes sur la page de confirmation pour l'entité allemande, exigé avant le 1er mai | Sans cela, pas de vente en Allemagne | Imani vérifie la règle exacte |
| L'événement `checkout_started` est émis deux fois sur Android | Conversion impossible à mesurer correctement | Joel, personne à désigner |

## Indicateurs

Conversion actuelle : 2,1 % sur mobile, 3,4 % sur ordinateur. Objectif du nouveau tunnel non arrêté (proposition : 2,8 % sur mobile).

## Prochaines étapes

- Textes des messages d'erreur pour Sofia : Imani, d'ici mardi.
- Prochain point : même heure, la semaine prochaine.
