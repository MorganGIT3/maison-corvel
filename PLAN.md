# Maison Corvel Immobilier — plan de construction

> « Le bon bien, au bon moment » · agence fictive à Rennes · 4 agents · vente et location.
> Toutes les données (agence, clients, biens, documents) sont fictives.

## 1. Objectif (mis à jour)

Une **application de démonstration** à filmer en vertical pour TikTok et Instagram : elle doit être
magnifique, fluide et **donner l'impression de fonctionner**. Il n'y a **ni backend ni vraie IA** :
chaque bouton joue une action crédible (réflexion de l'IA, texte qui s'écrit, cartes qui tombent,
« Envoyé ✓ »), tout se passe dans le navigateur. Déploiement unique en site statique sur Vercel.

Seules briques réelles, gratuites et sans clé, gardées parce qu'elles rendent la démo plus crédible :
- la recherche d'adresse de la **Géoplateforme** (data.geopf.fr/geocodage) pour l'estimation ;
- de **vraies ventes DVF de Rennes** (data.gouv.fr) embarquées dans un fichier statique ;
- la **dictée du navigateur** (fr-FR) et l'appareil photo du téléphone (sélection de fichiers).

## 2. Architecture

```
src/
  data/        données de démo (biens, personnes, lieux, accords, agenda, dossiers…)
  demo/        « moteur » de la démo
    store.ts   état de l'app (persisté dans le téléphone, remise à zéro en un clic,
               dates recalées sur aujourd'hui à chaque ouverture)
    ia/        résultats « IA » simulés mais cohérents avec les données :
               notes /100 + 2 phrases, messages, estimation, comptes rendus, dossiers, widget
    flux.ts    simulation du streaming (réflexion, texte qui s'écrit, éléments un par un)
  pages/       écrans agence + pages publiques
  components/  design system (shadcn/ui + composants Corvel)
public/data/dvf-rennes.json  ventes réelles (extrait DVF géolocalisé)
```

Stack : React 19 + Vite + TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion, lucide-react,
Recharts, Leaflet (fond OpenStreetMap), pdf-lib (courrier PDF).

## 3. Écrans

1. **Mes acheteurs** (ouverture) — « 12 biens trouvés pour vos acheteurs · 5 messages à valider »,
   fiches acheteurs (zone dessinée ou quartiers, budget, surface, pièces, extérieur, indispensables,
   bonus, délai), biens qui tombent en cascade avec anneau de note, file de validation (aperçu exact
   dans un cadre de téléphone : mail et SMS avec aperçu de lien), envoi animé, historique qui/quand.
2. **Tableau de bord** — bloc n°1 en grand, chiffres clés qui montent, agenda du jour, graphique.
3. **Estimations** — page publique (adresse → carte → ventes qui s'allument → fourchette) avec cases
   d'accord vides par défaut ; côté agence, estimations reçues avec ou sans accord.
4. **Messages 24 h/24** — widget de discussion (questions budget / financement / date, créneau de visite).
5. **Biens** — mandats et annonces repérées. 6. **Visites** — dictée → compte rendu → envoi ; point hebdo.
7. **Dossiers locataires** — dépôt (fichiers ou appareil photo), vérification, drapeau rouge, classement.
8. **Agenda**. 9. **Clients** (accord visible ; SMS/mail/appel bloqués sans accord → courrier PDF).
10. **Accords** (preuves, expiration 12 mois, retrait en un clic ou à l'oral). 11. **Réglages**
    (agence, agents, textes, modèles, « Ajouter un bien (démo) », remise à zéro).
Pages publiques : `/site` (site vitrine + widget), `/estimation`, `/b/:ref` (page du bien envoyée au client).

## 4. Moments filmés (scénarisés pour être parfaits)

- Ouverture → « 5 messages à valider » → un acheteur → biens en cascade avec leur note → message
  préparé avec photos → « Valider et envoyer » → envol + coche.
- « Ajouter un bien (démo) » → l'IA le repère pour le bon acheteur et rédige le message en direct.
- SMS à un vendeur sans accord → bloqué avec l'explication → courrier PDF à la place.
- Adresse → carte → ventes réelles autour → fourchette de prix.
- Dépôt d'un dossier locataire → drapeau rouge sur la fiche de paie incohérente.

## 5. Design

Fond #FAF8F5, vert profond #1F3A2E, doré #C8A96A, texte #1A1A1A. Fraunces (titres), Inter (texte),
chiffres tabulaires. Photos en vedette (grandes, arrondies, zoom au survol). Navigation à gauche,
tiroir sur téléphone. Animations 150–400 ms, respect de « réduire les animations ».

## 6. Ordre

1. Nettoyage (plus de backend) → 2. données + moteur → 3. fonction n°1 → 4. estimations, widget →
5. visites, dossiers → 6. le reste → 7. finitions, vérification téléphone/ordinateur, README, Vercel.
