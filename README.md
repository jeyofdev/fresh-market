# 🥬 FreshMarket

**FreshMarket** est une application e-commerce de vente de produits frais et artisanaux, développée avec Angular. Elle permet aux utilisateurs de parcourir un catalogue de produits, de gérer leur panier et de réaliser des commandes en ligne.

L'application dispose également d'un espace d'administration permettant de gérer les produits et les catégories.

## ✨ Fonctionnalités

### 🛍️ Espace client

- Consultation du catalogue de produits
- Navigation par catégories
- Recherche et filtrage des produits
- Consultation des fiches produits
- Gestion du panier
- Authentification des utilisateurs
- Gestion du processus de commande
- Paiement en ligne avec Stripe

### ⚙️ Administration

- Tableau de bord administrateur
- Gestion des produits (création, modification et suppression)
- Gestion des catégories
- Suivi des données du catalogue

## 🧰 Stack technique

### Frontend

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-B7178C?style=for-the-badge&logo=reactivex&logoColor=white)

### UI & Design System

![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white)

### Backend & API

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![JSON Server](https://img.shields.io/badge/JSON_Server-000000?style=for-the-badge&logo=json&logoColor=white)

### Paiement

![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

## 🏗️ Architecture

Le projet adopte une **Feature-Based Architecture**, qui organise le code par domaine fonctionnel plutôt que par type de fichier.

Cette organisation permet de mieux isoler les fonctionnalités, de faciliter la maintenance et de favoriser la réutilisation des composants.

Exemple simplifié :

```text
src/
└── app/
    ├── core/
    │   ├── guards/
    │   ├── interceptors/
    │   └── services/
    │
    ├── shared/
    │   ├── components/
    │   ├── directives/
    │   └── pipes/
    │
    ├── features/
    │   ├── auth/
    │   ├── cart/
    │   ├── category/
    │   ├── dashboard/
    │   ├── order/
    │   ├── product/
    │   └── ...
    │
    └── app.config.ts
```

Chaque fonctionnalité regroupe ses propres composants, modèles, services et pages lorsque nécessaire.

## 🚀 Installation

### Prérequis

- [Node.js](https://nodejs.org/)
- [Npm](https://www.npmjs.com/)
- [Bun](https://bun.sh/)

### Installer les dépendances

```bash
bun install
```

## ▶️ Lancement en développement

Le projet utilise JSON Server pour simuler une API REST locale et un serveur Node.js / Express pour gérer les paiements Stripe.

**1. Démarrer JSON Server**

Dans un premier terminal, à la racine du projet :

```bash
npm run server
```

L'API est disponible à l'adresse :

http://localhost:3000

**2. Démarrer le serveur Stripe**

Dans un deuxième terminal, accéder au dossier du serveur Stripe :

```bash
cd stripe-server
npm install
```

Créer un fichier `.env` dans ce dossier :

```env
STRIPE_SECRET_KEY=sk_test_...
```

Démarrer le serveur :

```bash
npm run start
```

Le serveur Stripe est disponible à l'adresse :

http://localhost:4242

**3. Démarrer l'application Angular**

#### Variables d'environnement Angular

L'application Angular utilise des variables d'environnement pour configurer les URL des API et la clé publique Stripe.

Configurer les fichiers d'environnement Angular selon l'environnement souhaité.

**Configuration locale :**

```env
STRIPE_PUBLISHABLE_KEY=pk_test_...
API_URL=http://localhost:3000
API_URL_PRODUCTION=http://localhost:3000
```

**Variables disponibles :**

| Variable                 | Description                                |
| ------------------------ | ------------------------------------------ |
| `STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe utilisée côté frontend |
| `API_URL`                | URL de l'API en développement              |
| `API_URL_PRODUCTION`     | URL de l'API en production                 |

Dans un troisième terminal, à la racine du projet :

```bash
npm run start
```

L'application est accessible à l'adresse :

http://localhost:4200

## 💳 Intégration Stripe

FreshMarket intègre Stripe pour assurer le traitement sécurisé des paiements en ligne.

### Responsabilités du serveur Stripe

- Création des PaymentIntents côté serveur
- Gestion des moyens de paiement
- Confirmation des paiements
- Transmission des informations du client et de facturation
- Gestion des réponses et erreurs de paiement
- Protection des clés secrètes à l'aide de variables d'environnement

### Architecture du paiement

```text
Angular (Frontend)
       |
       | Requête HTTP
       v
Node.js + (Stripe Server)
       |
       | API Stripe
       v
Stripe
       |
       | Résultat du paiement
       v
Node.js
       |
       | Réponse HTTP
       v
Angular (Frontend)
```

Les clés secrètes Stripe restent exclusivement côté serveur et ne sont jamais exposées dans l'application Angular.
Il est necessaire d'avoir un compte de développeur auprès de [stripe](https://dashboard.stripe.com/login) pour obtenir la clé publique et secrête.

## 📜 Scripts disponibles

| Commande         | Description                                    |
| ---------------- | ---------------------------------------------- |
| `bun start`      | Démarre le serveur de développement Angular    |
| `bun run build`  | Compile l'application                          |
| `bun test`       | Exécute les tests                              |
| `bun run server` | Démarre JSON Server                            |
| `bun run dev`    | Démarre le serveur Stripe (depuis son dossier) |

## 🎨 Interface utilisateur

L'identité visuelle de FreshMarket s'inspire des marchés frais et artisanaux :

- Palette de couleurs naturelles
- Tons crème et vert forêt
- Mise en avant des produits avec des visuels immersifs
- Interface responsive
- Composants UI réutilisables

## 📌 État du projet

Projet en cours de développement. De nouvelles fonctionnalités et améliorations sont progressivement intégrées.
