// Ce fichier s'occupe de la recherche, des filtres et du tri de l'annuaire.
import { chargerDonneesAssociations } from "./donnees.js";
import { ajouterMessage, creerCarteAssociation } from "./affichage.js";

// Cette fonction charge et affiche les associations sur la page d'accueil.
export async function chargerAssociations() {
    const conteneur = document.querySelector(".association-list");

    if (!conteneur) {
        return;
    }

    try {
        const associations = await chargerDonneesAssociations();
        remplirFiltreUFR(associations);
        initialiserRechercheAssociations(associations);
    } catch (erreur) {
        console.error("Erreur lors du chargement des associations :", erreur);
        ajouterMessage(conteneur, "Impossible de charger les associations.");
    }
}

// Cette fonction ajoute chaque UFR présente dans les données au menu de filtre.
function remplirFiltreUFR(associations) {
    const choixUFR = document.getElementById("ufr-select");

    if (!choixUFR) {
        return;
    }

    // On remet le menu à zéro avant d'y ajouter les UFR.
    choixUFR.textContent = "";
    const choixToutesUFR = document.createElement("option");
    choixToutesUFR.value = "";
    choixToutesUFR.textContent = "Toutes les UFR";
    choixUFR.appendChild(choixToutesUFR);

    const ufrAjoutees = [];

    for (let i = 0; i < associations.length; i++) {
        const ufr = associations[i].UFR;
        let ufrDejaAjoutee = false;

        if (!ufr) {
            continue;
        }

        // On vérifie que cette UFR n'est pas déjà dans le menu.
        for (let j = 0; j < ufrAjoutees.length; j++) {
            if (ufrAjoutees[j] === ufr) {
                ufrDejaAjoutee = true;
            }
        }

        if (!ufrDejaAjoutee) {
            ufrAjoutees.push(ufr);

            const option = document.createElement("option");
            option.value = ufr;
            option.textContent = ufr;
            choixUFR.appendChild(option);
        }
    }
}

// Cette fonction compare deux associations selon le tri choisi.
function comparerAssociations(premiere, deuxieme, ordre) {
    let valeurPremiere;
    let valeurDeuxieme;
    let sens = 1;

    if (ordre === "nom-asc" || ordre === "nom-desc") {
        valeurPremiere = (premiere.nom || "").toLowerCase();
        valeurDeuxieme = (deuxieme.nom || "").toLowerCase();

        if (ordre === "nom-desc") {
            sens = -1;
        }
    } else if (ordre === "date-asc" || ordre === "date-desc") {
        valeurPremiere = premiere["date-creation"] || "";
        valeurDeuxieme = deuxieme["date-creation"] || "";

        // Les dates manquantes restent à la fin, quel que soit le tri choisi.
        if (valeurPremiere === "" && valeurDeuxieme !== "") {
            return 1;
        }

        if (valeurPremiere !== "" && valeurDeuxieme === "") {
            return -1;
        }

        if (ordre === "date-desc") {
            sens = -1;
        }
    } else if (ordre === "membres-asc" || ordre === "membres-desc") {
        // Les associations sans nombre de membres restent à la fin de la liste.
        const membresPremiereManquants =
            premiere.membres === undefined || premiere.membres === null;
        const membresDeuxiemeManquants =
            deuxieme.membres === undefined || deuxieme.membres === null;

        if (membresPremiereManquants && !membresDeuxiemeManquants) {
            return 1;
        }

        if (!membresPremiereManquants && membresDeuxiemeManquants) {
            return -1;
        }

        valeurPremiere = Number(premiere.membres) || 0;
        valeurDeuxieme = Number(deuxieme.membres) || 0;

        if (ordre === "membres-desc") {
            sens = -1;
        }
    } else {
        return 0;
    }

    if (valeurPremiere < valeurDeuxieme) {
        return -1 * sens;
    }

    if (valeurPremiere > valeurDeuxieme) {
        return 1 * sens;
    }

    return 0;
}

// Cette fonction trie une copie de la liste sans changer l'ordre original.
function trierAssociations(associations, ordre) {
    const associationsTriees = [];

    // On copie les associations dans un nouveau tableau.
    for (let i = 0; i < associations.length; i++) {
        associationsTriees.push(associations[i]);
    }

    // Ce tri compare deux associations voisines et les échange si nécessaire.
    for (let i = 0; i < associationsTriees.length; i++) {
        for (let j = 0; j < associationsTriees.length - 1 - i; j++) {
            const comparaison = comparerAssociations(
                associationsTriees[j],
                associationsTriees[j + 1],
                ordre
            );

            if (comparaison > 0) {
                const associationTemporaire = associationsTriees[j];
                associationsTriees[j] = associationsTriees[j + 1];
                associationsTriees[j + 1] = associationTemporaire;
            }
        }
    }

    return associationsTriees;
}

// Cette fonction active la recherche, les filtres et le tri.
function initialiserRechercheAssociations(associations) {
    const champRecherche = document.querySelector(".search-bar");
    const boutonRecherche = document.querySelector(".search-button");
    const choixCategorie = document.getElementById("categorie-select");
    const choixUFR = document.getElementById("ufr-select");
    const choixTri = document.getElementById("tri-select");

    // Ces commandes ne sont présentes que sur la page d'accueil.
    if (!champRecherche || !boutonRecherche || !choixCategorie || !choixUFR || !choixTri) {
        return;
    }

    // Une catégorie peut être choisie depuis la page « Catégories ».
    const parametres = new URLSearchParams(window.location.search);
    const categorieDepuisAdresse = parametres.get("categorie");

    if (categorieDepuisAdresse) {
        choixCategorie.value = categorieDepuisAdresse;
    }

    function filtrerAssociations() {
        const texteRecherche = champRecherche.value.trim().toLowerCase();
        const categorieChoisie = choixCategorie.value;
        const ufrChoisie = choixUFR.value;
        const ordreChoisi = choixTri.value;
        const conteneur = document.querySelector(".association-list");
        const compteur = document.getElementById("nombre-resultats");
        const associationsTrouvees = [];

        // On garde les associations qui répondent à tous les critères.
        for (let i = 0; i < associations.length; i++) {
            const association = associations[i];
            const nom = (association.nom || "").toLowerCase();
            const sigle = (association.sigle || "").toLowerCase();
            const description = (association.description || "").toLowerCase();

            const texteCorrespond =
                nom.indexOf(texteRecherche) !== -1 ||
                sigle.indexOf(texteRecherche) !== -1 ||
                description.indexOf(texteRecherche) !== -1;

            const categorieCorrespond =
                categorieChoisie === "" ||
                association.categorie === categorieChoisie;

            const ufrCorrespond =
                ufrChoisie === "" || association.UFR === ufrChoisie;

            if (texteCorrespond && categorieCorrespond && ufrCorrespond) {
                associationsTrouvees.push(association);
            }
        }

        // On trie seulement après avoir appliqué les filtres.
        const associationsTriees = trierAssociations(
            associationsTrouvees,
            ordreChoisi
        );
        conteneur.textContent = "";

        // On affiche le nombre d'associations correspondant aux critères.
        if (associationsTriees.length === 1) {
            compteur.textContent = "1 association trouvée";
        } else {
            compteur.textContent =
                associationsTriees.length + " associations trouvées";
        }

        for (let i = 0; i < associationsTriees.length; i++) {
            conteneur.appendChild(
                creerCarteAssociation(associationsTriees[i], false)
            );
        }

        if (associationsTriees.length === 0) {
            ajouterMessage(
                conteneur,
                "Aucune association ne correspond à votre recherche."
            );
        }
    }

    boutonRecherche.addEventListener("click", filtrerAssociations);
    champRecherche.addEventListener("input", filtrerAssociations);
    choixCategorie.addEventListener("change", filtrerAssociations);
    choixUFR.addEventListener("change", filtrerAssociations);
    choixTri.addEventListener("change", filtrerAssociations);

    // Affiche la liste au premier chargement.
    filtrerAssociations();
}
