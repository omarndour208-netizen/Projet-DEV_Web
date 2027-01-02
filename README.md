# UGB Associations

UGB Associations est un annuaire étudiant qui présente des associations de
l'Université Gaston Berger (UGB). Le site permet de parcourir les fiches,
d'enregistrer des favoris et de proposer une nouvelle association.

> **Important :** c'est un projet front-end étudiant, pas un site officiel de
> l'UGB. Les informations doivent être vérifiées auprès de sources fiables
> avant d'être considérées comme officielles.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Lancer le projet](#lancer-le-projet)
- [Organisation des fichiers](#organisation-des-fichiers)
- [Fonctionnement du JavaScript](#fonctionnement-du-javascript)
- [Fichiers de données](#fichiers-de-données)
- [Ajouter ou modifier une association](#ajouter-ou-modifier-une-association)
- [Modifier ou ajouter une catégorie](#modifier-ou-ajouter-une-catégorie)
- [Stockage et limites](#stockage-et-limites)
- [Vérifications manuelles](#vérifications-manuelles)
- [Dépannage](#dépannage)

## Fonctionnalités

- Rechercher une association par son nom, son sigle ou sa description.
- Combiner la recherche avec des filtres par catégorie et par UFR.
- Trier les résultats par nom, date de création ou nombre de membres.
- Ouvrir la fiche détaillée d'une association.
- Ajouter et retirer des associations des favoris.
- Proposer une association avec vérification des champs obligatoires, du
  format de l'e-mail et du téléphone, de la longueur de la description et de
  l'unicité du sigle.

## Lancer le projet

Le site charge le fichier JSON avec `fetch` et utilise des modules JavaScript.
Il faut donc le lancer avec un serveur local. **Ne pas ouvrir `index.html` en
double-cliquant dessus** : l'adresse commencerait par `file://` et les données
ne pourraient pas être chargées correctement.

### Avec Python

1. Ouvrir le dossier du projet dans VS Code.
2. Ouvrir un terminal dans ce dossier.
3. Lancer cette commande :

   ```powershell
   py -m http.server 8000
   ```

4. Ouvrir <http://localhost:8000> dans le navigateur.
5. Pour arrêter le serveur, retourner dans le terminal et appuyer sur `Ctrl+C`.

Si la commande `py` n'est pas disponible, utiliser l'extension **Live Server**
de VS Code, si elle est installée. Démarrer le serveur depuis le dossier du
projet pour que les chemins vers les fichiers JSON et les images fonctionnent.

Le projet n'a pas besoin d'une installation `npm` pour être lancé.

## Organisation des fichiers

```text
Projet_Dev_Web/
├── index.html                    Page d'accueil et annuaire
├── association-details.html      Détails d'une association
├── categories.html               Présentation des catégories
├── creer-association.html        Formulaire de proposition
├── favoris.html                  Favoris du navigateur actuel
├── apropos.html                  Présentation du projet
├── contact.html                  Informations pour contacter/proposer
├── styles.css                    Styles communs et affichage mobile
├── script.js                     Barre de navigation
├── js/
│   ├── associations.js           Point de départ des fonctions de l'annuaire
│   ├── donnees.js                Chargement JSON et stockage local
│   ├── affichage.js              Cartes, favoris et détails
│   ├── recherche.js               Recherche, filtres et tri
│   └── formulaire.js              Validation et enregistrement du formulaire
├── json/
│   └── associations.json         Toutes les fiches des associations
└── images/
    └── association-logo.jpeg     Image affichée si un logo ne se charge pas
```

### Rôle des fichiers JavaScript

- **`script.js`** construit la barre de navigation et met en évidence la page
  actuellement ouverte.
- **`js/associations.js`** démarre les fonctions de l'annuaire quand la page
  est prête. Il sert de point d'entrée.
- **`js/donnees.js`** charge le fichier JSON et lit ou enregistre les
  favoris et propositions dans le navigateur.
- **`js/affichage.js`** crée les cartes, les fiches détaillées et la page des
  favoris.
- **`js/recherche.js`** filtre et trie les associations affichées à l'accueil.
- **`js/formulaire.js`** vérifie les champs et enregistre les propositions.

Les fichiers JavaScript de `js/` sont des **modules ES** : `import` sert à
utiliser une fonction provenant d'un autre fichier et `export` sert à rendre
une fonction disponible. Les pages HTML chargent le point d'entrée avec
`<script type="module">`. Garder les nouvelles fonctions dans le fichier qui
correspond à leur responsabilité aide à retrouver et modifier le code.

## Fonctionnement du JavaScript

1. `script.js` affiche la navigation.
2. La page charge `js/associations.js` comme module.
3. Le point d'entrée appelle les fonctions de recherche, d'affichage et de
   formulaire. Chaque fonction vérifie d'abord si les éléments HTML dont elle a
   besoin sont présents : par exemple, le formulaire n'est initialisé que sur
   `creer-association.html`.
4. `js/donnees.js` lit le JSON et ajoute les propositions conservées dans
   le navigateur.
5. Les autres modules affichent les données ou permettent de les modifier.

La fiche détaillée est ouverte avec l'identifiant de l'association dans
l'adresse, par exemple `association-details.html?id=7`.

## Fichier de données

Toutes les fiches sont réunies dans un seul tableau JSON :
`json/associations.json`. Le site lit ce fichier au chargement, puis ajoute à
l'affichage les propositions sauvegardées dans le navigateur.

Une fiche peut contenir les propriétés suivantes :

| Propriété | Rôle |
| --- | --- |
| `id` | Identifiant numérique unique parmi toutes les fiches |
| `nom` | Nom de l'association |
| `sigle` | Sigle; utiliser une chaîne vide s'il n'est pas connu |
| `type-organisme` | Précise si la fiche décrit une association ou un service universitaire |
| `UFR` | UFR ou structure liée à l'association |
| `public-concerne` | Public visé, notamment lorsque l'UFR n'est pas connue |
| `commune`, `departement`, `region` | Origine géographique des membres pour une amicale territoriale |
| `informations-provisoires` | `true` si la fiche contient des exemples fictifs à remplacer |
| `description` | Courte présentation |
| `categorie` | Valeur de catégorie, par exemple `culturelle` |
| `activites` | Liste d'activités, chacune avec `nom` et `description` |
| `date-creation` | Date au format `AAAA-MM-JJ`, ou `null` si inconnue |
| `membres` | Nombre de membres, ou `null` si inconnu |
| `email`, `telephone` | Coordonnées, ou chaîne vide si inconnues |
| `reseaux-sociaux` | Liens vers les réseaux sociaux |
| `site-web` | Adresse du site officiel, lorsqu'il existe |
| `logo` | Adresse d'une image, ou chaîne vide pour utiliser l'image de remplacement |

Exemple de structure (remplacer les exemples par des informations vérifiées) :

```json
{
  "id": 11,
  "nom": "Nom de l'association",
  "sigle": "SIGLE",
  "UFR": "",
  "description": "Description de l'association.",
  "categorie": "culturelle",
  "activites": [],
  "date-creation": null,
  "membres": null,
  "email": "",
  "telephone": "",
  "reseaux-sociaux": {},
  "logo": ""
}
```

Le fichier JSON doit rester valide : utiliser des guillemets doubles autour des
noms de propriétés et des textes, séparer les éléments avec des virgules et ne
pas ajouter de commentaires dans le JSON. Chaque identifiant doit être unique.
Les informations inconnues peuvent rester vides ou à `null`.

La fiche du Club Informatique UGB et certaines informations d'autres fiches
restent à confirmer. Les liens directs vers des images Facebook peuvent expirer;
le site affiche alors `images/association-logo.jpeg`.

Les fiches marquées `"informations-provisoires": true` contiennent des données
inventées pour servir d'exemples. L'annuaire les signale comme fictives; remplace
ces valeurs par des informations confirmées avant de présenter ou publier le
projet.

## Ajouter ou modifier une association

Pour ajouter une fiche directement à l'annuaire :

1. Ouvrir `json/associations.json`.
2. Ajouter un nouvel objet dans le tableau.
3. Vérifier que son `id` n'est utilisé par aucune autre fiche.
4. Laisser à `null` ou vide toute information qui n'a pas été vérifiée.
5. Vérifier que le fichier est du JSON valide et recharger l'accueil.

Les fiches entrées par le formulaire ne modifient pas les fichiers JSON. Elles
sont visibles uniquement dans le navigateur où elles ont été proposées.

## Modifier ou ajouter une catégorie

Les valeurs de catégories doivent correspondre entre les pages et les données :

1. Ajouter ou modifier l'option dans le filtre de `index.html`.
2. Ajouter ou modifier l'option dans le formulaire de
   `creer-association.html`.
3. Ajouter une carte et un lien de filtre dans `categories.html`.
4. Enregistrer la même valeur (en minuscules, sans accent) dans le champ
   `categorie` des fiches JSON.

Le lien de catégorie utilise une adresse comme
`index.html?categorie=culturelle`; `js/recherche.js` lit cette valeur et
sélectionne le filtre correspondant.

## Stockage et limites

Le projet n'a pas de serveur applicatif ni de base de données.

- Les favoris sont enregistrés dans le `localStorage` sous la clé `favoris`.
- Les propositions sont enregistrées sous la clé `associationsProposees`.
- Le stockage est propre au navigateur et à l'appareil utilisés. Il ne se
  synchronise pas avec les autres étudiants.
- Une proposition n'est pas envoyée à l'équipe et n'est pas ajoutée
  automatiquement aux fichiers JSON. Pour la partager, vérifier les données et
  modifier les JSON manuellement.

## Vérifications manuelles

Il n'y a pas de commande de test automatisée configurée dans ce projet. Après
une modification, lancer le site avec un serveur local et vérifier les pages
concernées. Liste de vérification suggérée :

- L'accueil affiche les associations et le compteur de résultats.
- La recherche, les filtres par catégorie/UFR et le tri mettent à jour la liste.
- Un clic sur une carte ouvre les bons détails.
- Les boutons ajoutent ou retirent bien une association des favoris.
- Le formulaire affiche les erreurs près des champs invalides.
- Une proposition valide apparaît avec le statut « En attente de validation »
  dans ce même navigateur.
- Les liens de navigation et les pages restent utilisables sur un petit écran.

## Dépannage

- **La liste est vide ou un message d'erreur s'affiche :** vérifier que le
  serveur local est lancé depuis le dossier racine et que les fichiers
  JSON existent dans `json/`.
- **Le navigateur affiche une erreur de module ou de sécurité :** utiliser
  l'adresse `http://localhost:8000` fournie par le serveur, pas une adresse
  `file://`.
- **Un logo manque :** vérifier l'adresse dans la propriété `logo`. Les images
  externes peuvent être indisponibles ou expirer; l'image de remplacement est
  utilisée dans ce cas.
- **Une proposition ou un favori n'est pas visible sur un autre ordinateur :**
  c'est normal, les données sont stockées uniquement dans le navigateur actuel.
