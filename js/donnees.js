// Ce fichier s'occupe du chargement des données et de leur sauvegarde locale.

// Nom utilisé pour enregistrer les propositions dans le navigateur.
const CLE_PROPOSITIONS = "associationsProposees";

// Cette fonction lit les associations dans les deux fichiers JSON.
// Elle ajoute aussi les propositions enregistrées dans ce navigateur.
export async function chargerDonneesAssociations() {
    const reponse = await fetch("./json/associations.json");

    if (!reponse.ok) {
        throw new Error("Impossible de charger le fichier des associations.");
    }

    const associations = await reponse.json();
    const reponseComplement = await fetch(
        "./json/associations-ugb-complement.json"
    );

    if (!reponseComplement.ok) {
        throw new Error("Impossible de charger le fichier complémentaire.");
    }

    const associationsComplementaires = await reponseComplement.json();
    const propositions = obtenirPropositions();

    // On ajoute les associations du deuxième fichier JSON.
    for (let i = 0; i < associationsComplementaires.length; i++) {
        associations.push(associationsComplementaires[i]);
    }

    // On ajoute les propositions enregistrées dans le navigateur.
    for (let i = 0; i < propositions.length; i++) {
        associations.push(propositions[i]);
    }

    return associations;
}

// Cette fonction lit les propositions enregistrées dans le navigateur.
export function obtenirPropositions() {
    try {
        const texteEnregistre = localStorage.getItem(CLE_PROPOSITIONS);

        if (texteEnregistre === null) {
            return [];
        }

        const propositions = JSON.parse(texteEnregistre);

        if (Array.isArray(propositions)) {
            return propositions;
        }

        return [];
    } catch (erreur) {
        console.error("Impossible de lire les propositions :", erreur);
        return [];
    }
}

// Cette fonction sauvegarde les propositions dans le navigateur.
export function enregistrerPropositions(propositions) {
    localStorage.setItem(CLE_PROPOSITIONS, JSON.stringify(propositions));
}

// Cette fonction lit les identifiants des associations favorites.
export function obtenirFavoris() {
    try {
        const texteEnregistre = localStorage.getItem("favoris");

        if (texteEnregistre === null) {
            return [];
        }

        const favorisEnregistres = JSON.parse(texteEnregistre);
        const favoris = [];

        if (!Array.isArray(favorisEnregistres)) {
            return [];
        }

        // On transforme chaque identifiant en nombre.
        for (let i = 0; i < favorisEnregistres.length; i++) {
            favoris.push(Number(favorisEnregistres[i]));
        }

        return favoris;
    } catch (erreur) {
        console.error("Impossible de lire les favoris :", erreur);
        return [];
    }
}

// Cette fonction ajoute ou retire un identifiant de la liste des favoris.
export function mettreAJourFavori(idAssociation, ajouter) {
    const anciensFavoris = obtenirFavoris();
    const nouveauxFavoris = [];
    let associationDejaFavorite = false;

    // On copie les favoris actuels dans un nouveau tableau.
    for (let i = 0; i < anciensFavoris.length; i++) {
        nouveauxFavoris.push(anciensFavoris[i]);

        if (anciensFavoris[i] === idAssociation) {
            associationDejaFavorite = true;
        }
    }

    if (ajouter && !associationDejaFavorite) {
        nouveauxFavoris.push(idAssociation);
    }

    if (!ajouter) {
        // On construit une liste sans l'association à retirer.
        const favorisSansAssociation = [];

        for (let i = 0; i < nouveauxFavoris.length; i++) {
            if (nouveauxFavoris[i] !== idAssociation) {
                favorisSansAssociation.push(nouveauxFavoris[i]);
            }
        }

        localStorage.setItem("favoris", JSON.stringify(favorisSansAssociation));
        return;
    }

    // JSON.stringify transforme le tableau en texte pour l'enregistrement.
    localStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
}
