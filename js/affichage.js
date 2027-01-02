// Ce fichier s'occupe de créer les cartes et d'afficher les pages de contenu.
import {
    chargerDonneesAssociations,
    obtenirFavoris,
    mettreAJourFavori
} from "./donnees.js";

// Cette fonction ajoute un élément avec du texte dans un autre élément.
// Exemple : ajouterTexte(parent, "h2", "Titre").
function ajouterTexte(parent, nomBalise, texte) {
    const element = document.createElement(nomBalise);
    element.textContent = texte;
    parent.appendChild(element);
    return element;
}

// Cette fonction ajoute un logo ou l'image de remplacement.
function ajouterLogoAssociation(parent, association) {
    const image = document.createElement("img");
    image.className = "association-logo";
    image.src = association.logo || "images/association-logo.jpeg";
    image.alt = "Logo de " + (association.nom || "l'association");

    image.addEventListener("error", function () {
        // Ne pas essayer le même logo de remplacement en boucle s'il est absent.
        if (image.src.indexOf("association-logo.jpeg") === -1) {
            image.src = "images/association-logo.jpeg";
        }
    });

    parent.appendChild(image);
}

// Cette fonction crée et retourne une carte pour une association.
export function creerCarteAssociation(association, afficherBoutonRetirer) {
    const article = document.createElement("article");
    article.className = "association";

    const carte = document.createElement("div");
    carte.className = "association-card";

    ajouterLogoAssociation(carte, association);

    const informations = document.createElement("div");
    informations.className = "association-info";

    ajouterTexte(informations, "h3", association.nom || "Association");

    if (association.sigle) {
        ajouterTexte(informations, "p", association.sigle);
    }

    if (association["type-organisme"]) {
        ajouterTexte(
            informations,
            "p",
            "Type : " + association["type-organisme"]
        );
    }

    ajouterTexte(
        informations,
        "p",
        association.description || "Aucune description disponible."
    );

    if (association.categorie) {
        ajouterTexte(informations, "p", "Catégorie : " + association.categorie);
    }

    if (association.statut) {
        const statut = ajouterTexte(informations, "p", association.statut);
        statut.className = "association-status";
    }

    if (association["informations-provisoires"]) {
        const noteProvisoire = ajouterTexte(
            informations,
            "p",
            "Données fictives à vérifier"
        );
        noteProvisoire.className = "association-status";
    }

    carte.appendChild(informations);

    const actions = document.createElement("div");
    actions.className = "association-actions";

    const boutonFavori = document.createElement("button");
    boutonFavori.type = "button";
    boutonFavori.className = "favoris-button";

    if (afficherBoutonRetirer) {
        boutonFavori.textContent = "Retirer des favoris";
    } else {
        boutonFavori.textContent = "Ajouter aux favoris";
    }

    actions.appendChild(boutonFavori);
    carte.appendChild(actions);
    article.appendChild(carte);

    // Le clic sur le bouton ne doit pas ouvrir la page des détails.
    boutonFavori.addEventListener("click", function (evenement) {
        evenement.stopPropagation();

        if (afficherBoutonRetirer) {
            mettreAJourFavori(Number(association.id), false);
            article.remove();
            afficherMessageFavorisVide();
        } else {
            mettreAJourFavori(Number(association.id), true);
            boutonFavori.textContent = "Ajouté aux favoris";
        }
    });

    // Un clic ailleurs sur la carte ouvre la page de détails.
    article.addEventListener("click", function () {
        window.location.href =
            "association-details.html?id=" + association.id;
    });

    return article;
}

// Cette fonction efface un conteneur et y affiche un message.
export function ajouterMessage(conteneur, message) {
    conteneur.textContent = "";
    ajouterTexte(conteneur, "p", message);
}

// Cette fonction affiche un message si le dernier favori vient d'être retiré.
function afficherMessageFavorisVide() {
    const conteneur = document.querySelector(".favoris-list");

    if (conteneur && obtenirFavoris().length === 0) {
        ajouterMessage(
            conteneur,
            "Aucune association favorite pour le moment."
        );
    }
}

// Cette fonction affiche les associations favorites sur la page des favoris.
export async function afficherFavoris() {
    const conteneur = document.querySelector(".favoris-list");

    if (!conteneur) {
        return;
    }

    const favoris = obtenirFavoris();

    if (favoris.length === 0) {
        ajouterMessage(conteneur, "Aucune association favorite pour le moment.");
        return;
    }

    try {
        const associations = await chargerDonneesAssociations();
        let nombreAffiche = 0;
        conteneur.textContent = "";

        for (let i = 0; i < associations.length; i++) {
            let estFavorite = false;

            for (let j = 0; j < favoris.length; j++) {
                if (Number(associations[i].id) === favoris[j]) {
                    estFavorite = true;
                }
            }

            if (estFavorite) {
                conteneur.appendChild(
                    creerCarteAssociation(associations[i], true)
                );
                nombreAffiche++;
            }
        }

        if (nombreAffiche === 0) {
            ajouterMessage(conteneur, "Aucune association favorite pour le moment.");
        }
    } catch (erreur) {
        console.error("Erreur lors du chargement des favoris :", erreur);
        ajouterMessage(conteneur, "Impossible de charger les favoris.");
    }
}

// Cette fonction ajoute un lien cliquable dans une liste.
function ajouterLien(liste, nom, adresse, texte) {
    const ligne = document.createElement("li");
    ligne.appendChild(document.createTextNode(nom + " : "));

    const lien = document.createElement("a");
    lien.href = adresse;
    lien.textContent = texte;
    ligne.appendChild(lien);

    liste.appendChild(ligne);
}

// Cette fonction cherche l'association demandée et affiche ses détails.
export async function afficherDetailsAssociation() {
    const conteneur = document.querySelector(".association-details");

    if (!conteneur) {
        return;
    }

    // L'identifiant se trouve dans l'adresse, par exemple ?id=2.
    const parametres = new URLSearchParams(window.location.search);
    const idAssociation = Number(parametres.get("id"));

    if (idAssociation === 0) {
        ajouterMessage(conteneur, "Association introuvable.");
        return;
    }

    try {
        const associations = await chargerDonneesAssociations();
        let associationTrouvee = null;

        for (let i = 0; i < associations.length; i++) {
            if (Number(associations[i].id) === idAssociation) {
                associationTrouvee = associations[i];
            }
        }

        if (associationTrouvee === null) {
            ajouterMessage(conteneur, "Association introuvable.");
            return;
        }

        const association = associationTrouvee;
        conteneur.textContent = "";

        ajouterLogoAssociation(conteneur, association);

        if (association["date-creation"]) {
            ajouterTexte(
                conteneur,
                "p",
                "Date de création : " + association["date-creation"]
            );
        }

        ajouterTexte(
            conteneur,
            "h1",
            (association.nom || "Association") +
                " (" +
                (association.sigle || "-") +
                ")"
        );

        if (association.statut) {
            const statut = ajouterTexte(conteneur, "p", association.statut);
            statut.className = "association-status";
        }

        if (association["type-organisme"]) {
            ajouterTexte(
                conteneur,
                "p",
                "Type : " + association["type-organisme"]
            );
        }

        if (association["informations-provisoires"]) {
            const noteProvisoire = ajouterTexte(
                conteneur,
                "p",
                "Données fictives à vérifier avant publication"
            );
            noteProvisoire.className = "association-status";
        }

        if (association.UFR) {
            ajouterTexte(conteneur, "p", "UFR : " + association.UFR);
        }

        if (association.commune || association.departement || association.region) {
            const lieux = [];

            if (association.commune) {
                lieux.push("Commune : " + association.commune);
            }

            if (association.departement) {
                lieux.push("Département : " + association.departement);
            }

            if (association.region) {
                lieux.push("Région : " + association.region);
            }

            ajouterTexte(conteneur, "p", lieux.join(" | "));
        }

        if (association["public-concerne"]) {
            ajouterTexte(
                conteneur,
                "p",
                "Public concerné : " + association["public-concerne"]
            );
        }

        if (association.categorie) {
            ajouterTexte(
                conteneur,
                "p",
                "Catégorie : " + association.categorie
            );
        }

        if (association.membres) {
            ajouterTexte(
                conteneur,
                "p",
                "Nombre de membres : " + association.membres
            );
        }

        ajouterTexte(
            conteneur,
            "p",
            association.description || "Aucune description disponible."
        );

        // On ajoute les activités, si l'association en possède.
        if (Array.isArray(association.activites) && association.activites.length > 0) {
            ajouterTexte(conteneur, "h2", "Activités");
            const listeActivites = document.createElement("ul");

            for (let i = 0; i < association.activites.length; i++) {
                const activite = association.activites[i];
                ajouterTexte(
                    listeActivites,
                    "li",
                    activite.nom + " : " + activite.description
                );
            }

            conteneur.appendChild(listeActivites);
        }

        const listeContacts = document.createElement("ul");
        let nombreContacts = 0;

        if (association.email) {
            ajouterLien(
                listeContacts,
                "E-mail",
                "mailto:" + association.email,
                association.email
            );
            nombreContacts++;
        }

        if (association.telephone) {
            ajouterLien(
                listeContacts,
                "Téléphone",
                "tel:" + association.telephone,
                association.telephone
            );
            nombreContacts++;
        }

        if (nombreContacts > 0) {
            ajouterTexte(conteneur, "p", "Contact :");
            conteneur.appendChild(listeContacts);
        }

        // On affiche les réseaux sociaux s'ils existent dans le fichier JSON.
        const reseauxSociaux = association["reseaux-sociaux"] || {};
        const listeReseaux = document.createElement("ul");
        let nombreReseaux = 0;

        for (const nomReseau in reseauxSociaux) {
            ajouterLien(
                listeReseaux,
                nomReseau,
                reseauxSociaux[nomReseau],
                reseauxSociaux[nomReseau]
            );
            nombreReseaux++;
        }

        if (nombreReseaux > 0) {
            ajouterTexte(conteneur, "p", "Réseaux sociaux :");
            conteneur.appendChild(listeReseaux);
        }

        if (association["site-web"]) {
            ajouterTexte(conteneur, "p", "Site officiel :");
            const lienSite = document.createElement("a");
            lienSite.href = association["site-web"];
            lienSite.target = "_blank";
            lienSite.rel = "noopener noreferrer";
            lienSite.textContent = "Consulter le site de l'UGB";
            conteneur.appendChild(lienSite);
        }
    } catch (erreur) {
        console.error("Erreur lors du chargement des détails :", erreur);
        ajouterMessage(
            conteneur,
            "Impossible de charger les détails de l'association."
        );
    }
}
