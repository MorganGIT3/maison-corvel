# Maison Corvel Immobilier — app de démonstration

Agence immobilière **fictive** à Rennes (« Le bon bien, au bon moment »), conçue pour être filmée en vertical (TikTok, Reels, Shorts).

## Les designs

Mêmes fonctionnalités, mêmes données : seul le design change (navigation, écran d'accès, accueil, typographies, couleurs, formes, animations).

| Design | Lien | L'idée |
| --- | --- | --- |
| Corvel (d'origine) | https://maison-corvel.vercel.app | Vert forêt et or, Fraunces |
| Éditorial | https://corvel-editorial.vercel.app | Un magazine d'architecture : serif de titrage, filets, une de journal |
| Nuit | https://corvel-nuit.vercel.app | Luxe du soir : noir chaud, champagne, cadran de montre, dock flottant |
| Suisse | https://corvel-suisse.vercel.app | Grille, noir, blanc, rouge signal, chiffres géants, bandeau défilant |
| Doux | https://corvel-doux.vercel.app | Chaleureux : pastels, boutons en relief, porte qui s'ouvre |
| Atelier | https://corvel-atelier.vercel.app | Sobre : pierre et olive, typographie fine, grandes photos |

Le design est choisi au build par la variable `VITE_THEME` (`corvel`, `editorial`, `nuit`, `suisse`, `doux`, `atelier`). Le code est dans `src/themes/<design>/` ; ce qu'un design ne redessine pas reprend le design d'origine.

En local, on passe d'un design à l'autre avec `?theme=nuit` dans l'adresse (le choix est mémorisé).

## Code d'accès

Chaque design (Éditorial, Nuit, Suisse, Doux, Atelier) est protégé par un code : **4815** pour l'instant. Une fois le bon code saisi, l'appareil est retenu 30 jours. Le code n'est jamais écrit dans le site : seule son empreinte l'est.

Pour le changer : Vercel → le projet (ex. `corvel-nuit`) → Settings → Environment Variables → `CODE_ACCES` → Edit, puis Deployments → Redeploy. Sans `CODE_ACCES` (cas du design d'origine), n'importe quel code de 4 chiffres ou plus ouvre l'app.

## Mettre à jour en ligne

Le code est sur GitHub (dépôt privé `MorganGIT3/maison-corvel`). **Chaque push sur `main` reconstruit automatiquement les 5 designs.** Le design d'origine (`maison-corvel`) se redéploie à part avec `npx vercel --prod` après `npx vercel link --project maison-corvel`.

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

Puis ouvrir http://localhost:5173 (ajouter `?theme=editorial`, `?theme=nuit`… pour voir un autre design). En local, **n'importe quel code de 4 chiffres ou plus** ouvre l'app, puis on choisit l'agent.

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

Les 5 designs se mettent à jour tout seuls à chaque push sur GitHub. Pour publier à la main un design (connecté à votre compte Vercel) :

```powershell
npx vercel link --yes --project corvel-nuit
```

```powershell
npx vercel deploy --prod
```

`vercel.json` gère les routes de l'app. Le site est servi en HTTPS, indispensable pour le micro et la caméra sur téléphone. Chaque lien de bien (`/b/MC-2401`…) affiche sa photo, son titre et son prix dans un SMS ou sur WhatsApp, grâce aux pages générées au build.

## Où sont les choses

- `src/data/` : biens, acheteurs, vendeurs, locataires, agenda, conversations, textes d'accord (tout est fictif, modifiable à la main).
- `src/demo/` : le moteur de démo (état, actions, remise à zéro) et l'« IA » simulée (`src/demo/ia/` : notes de correspondance, rédaction des messages, comptes rendus, estimation, lecture des dossiers).
- `src/pages/` : écrans agence et pages publiques. `src/components/` : éléments partagés.
- `src/themes/` : les designs (navigation, écran d'accès, accueil, notes, couleurs, typographies, animations).
- `public/data/dvf-rennes.json` : ventes DVF. Pour les mettre à jour : `npm run dvf:preparer`.

> Les textes d'accord sont à faire valider par un juriste avant une vraie utilisation. Cette démonstration montre le fonctionnement, elle ne constitue pas un conseil juridique.
