# Maison Corvel Immobilier — app de démonstration

Agence immobilière **fictive** à Rennes (« Le bon bien, au bon moment »), conçue pour être filmée en vertical (TikTok, Reels, Shorts).

**En ligne : https://maison-corvel.vercel.app** (projet Vercel `maison-corvel`). Après une modification, redéployer avec `npx vercel --prod`.

**Tout est simulé dans le navigateur** : pas de base de données, pas de serveur, pas de vraie IA. Les boutons font comme si : un message « part », un courrier se génère, une visite se réserve… et l'état est mémorisé dans le navigateur (localStorage) jusqu'à la remise à zéro.

Ce qui est réel :

- les **ventes DVF** de Rennes 2023-2025 (fichier embarqué, 9 391 ventes) et le **géocodage** des adresses (Géoplateforme IGN) pour l'estimation ;
- les **cartes** OpenStreetMap ;
- le **courrier PDF** généré pour un contact sans accord ;
- la **dictée vocale** du navigateur quand elle est disponible (sinon, dictée simulée).

Toutes les personnes, agences et coordonnées sont inventées (téléphones en 06 39 98 xx xx, e-mails en @example.com).

## Lancer en local

```powershell
npm install
```

```powershell
npm run dev
```

Puis ouvrir http://localhost:5173. **Code PIN : n'importe quel code de 4 chiffres ou plus**, puis choisir l'agent.

## Avant un tournage

1. **Réglages → « Remettre la démo à zéro »** : on repart de « 12 biens trouvés · 5 messages à valider ».
2. **Réglages → « Dictée simulée »** : le micro « entend » des notes de visite, pour filmer sans parler.
3. Sur iPhone : Safari → Partager → **« Sur l'écran d'accueil »**, puis ouvrir depuis l'icône (plein écran, sans barre d'adresse).
4. Les dates se recalent toutes seules sur le jour du tournage (les visites « d'aujourd'hui » restent d'aujourd'hui).

## Les moments à filmer

| Moment | Où | Geste |
| --- | --- | --- |
| 12 biens trouvés, 5 messages à valider | **Mes acheteurs** (accueil) | Ouvrir un acheteur : les notes /100 tombent en cascade |
| L'IA a écrit, l'agent valide | **Mes acheteurs → File de validation** | « Valider et envoyer » : l'envoi s'anime, l'historique garde qui et quand |
| Un nouveau mandat arrive | **Réglages → « Ajouter un bien (démo) »** | Le bien est comparé aux acheteurs, le message s'écrit sous vos yeux |
| Estimation en 2 minutes | **/estimation** (page publique) | Taper « 17 rue de Brest » : la carte zoome, les vraies ventes s'allument |
| Assistant 24 h/24 | **/widget** (ou la bulle du **/site**) | Conversation : budget, financement, délai, biens proposés, créneau réservé |
| Compte rendu dicté | **Visites → « Dicter le compte rendu »** | Micro → notes → compte rendu rédigé → « Valider et envoyer » au vendeur |
| Point du lundi | **Visites → « Point de la semaine »** | « Générer le point » pour un mandat |
| Dossier locataire | **Dossiers locataires** | Déposer les pièces de démo : le bulletin de salaire incohérent est signalé |
| Contact bloqué → courrier | **Clients → Gérard Lemoine** | SMS bloqué faute d'accord → lettre PDF prête à poster |
| La preuve de chaque accord | **Accords** | Filtrer, ouvrir une « Preuve » |

Pages publiques utiles : `/site`, `/estimation`, `/widget`, `/b/MC-2402` (la page d'un bien envoyée à un acheteur), `/accord/a_morel` (le client coche ses accords), `/retrait/a_morel` (retrait en un clic).

## Mettre en ligne (Vercel)

Connecté à votre compte Vercel :

```powershell
npx vercel
```

```powershell
npx vercel --prod
```

`vercel.json` gère les routes de l'app. Le site est servi en HTTPS, indispensable pour le micro et la caméra sur téléphone. Chaque lien de bien (`/b/MC-2401`…) affiche sa photo, son titre et son prix dans un SMS ou sur WhatsApp, grâce aux pages générées au build.

Vérifier le build avant :

```powershell
npm run build
```

## Où sont les choses

- `src/data/` : biens, acheteurs, vendeurs, locataires, agenda, conversations, textes d'accord (tout est fictif, modifiable à la main).
- `src/demo/` : le moteur de démo (état, actions, remise à zéro) et l'« IA » simulée (`src/demo/ia/` : notes de correspondance, rédaction des messages, comptes rendus, estimation, lecture des dossiers).
- `src/pages/` : écrans agence et pages publiques. `src/components/` : éléments partagés.
- `public/data/dvf-rennes.json` : ventes DVF. Pour les mettre à jour : `npm run dvf:preparer`.

> Les textes d'accord sont à faire valider par un juriste avant une vraie utilisation. Cette démonstration montre le fonctionnement, elle ne constitue pas un conseil juridique.
