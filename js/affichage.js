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
    return image;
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

    if (adresse.indexOf("https://") === 0 || adresse.indexOf("http://") === 0) {
        lien.target = "_blank";
        lien.rel = "noopener noreferrer";
    }

    ligne.appendChild(lien);

    liste.appendChild(ligne);
}

// Cette fonction ajoute un renseignement dans la liste des informations.
function ajouterInformation(liste, nom, valeur) {
    const ligne = document.createElement("div");
    ligne.className = "detail-fact";
    ajouterTexte(ligne, "dt", nom);
    ajouterTexte(ligne, "dd", valeur);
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

    if (!Number.isInteger(idAssociation) || idAssociation < 1) {
        ajouterMessage(conteneur, "Association introuvable.");
        conteneur.classList.add("detail-error");
        conteneur.setAttribute("aria-busy", "false");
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
            conteneur.classList.add("detail-error");
            conteneur.setAttribute("aria-busy", "false");
            return;
        }

        const association = associationTrouvee;
        conteneur.textContent = "";
        conteneur.setAttribute("aria-busy", "false");
        document.title =
            (association.nom || "Détails de l'association") +
            " - UGB Associations";

        const lienRetour = document.createElement("a");
        lienRetour.className = "detail-back-link";
        lienRetour.href = "index.html";
        lienRetour.textContent = "← Retour à l'annuaire";
        conteneur.appendChild(lienRetour);

        const entete = document.createElement("section");
        entete.className = "detail-hero";
        ajouterLogoAssociation(entete, association);

        const introduction = document.createElement("div");
        introduction.className = "detail-hero-info";

        if (association.categorie) {
            const categorie = ajouterTexte(
                introduction,
                "span",
                association.categorie
            );
            categorie.className = "detail-badge";
        }

        if (association["type-organisme"]) {
            const typeOrganisme = ajouterTexte(
                introduction,
                "span",
                association["type-organisme"]
            );
            typeOrganisme.className = "detail-badge detail-badge-muted";
        }

        ajouterTexte(
            introduction,
            "h1",
            association.nom || "Association sans nom"
        );

        if (association.sigle) {
            const sigle = ajouterTexte(introduction, "p", association.sigle);
            sigle.className = "detail-acronym";
        }

        if (association.statut) {
            const statut = ajouterTexte(introduction, "p", association.statut);
            statut.className = "association-status";
        }

        if (association["informations-provisoires"]) {
            const noteProvisoire = ajouterTexte(
                introduction,
                "p",
                "Données fictives à vérifier avant publication"
            );
            noteProvisoire.className = "association-status";
        }

        entete.appendChild(introduction);
        conteneur.appendChild(entete);

        const resume = document.createElement("section");
        resume.className = "detail-panel";
        ajouterTexte(resume, "h2", "Présentation");
        ajouterTexte(
            resume,
            "p",
            association.description || "Aucune description disponible."
        );
        conteneur.appendChild(resume);

        const sectionInformations = document.createElement("section");
        sectionInformations.className = "detail-panel";
        ajouterTexte(sectionInformations, "h2", "Informations");
        const listeInformations = document.createElement("dl");
        listeInformations.className = "detail-facts";

        if (association.UFR) {
            ajouterInformation(listeInformations, "UFR", association.UFR);
        }

        if (association["public-concerne"]) {
            ajouterInformation(
                listeInformations,
                "Public concerné",
                association["public-concerne"]
            );
        }

        if (association.commune || association.departement || association.region) {
            let localisation = "";

            if (association.commune) {
                localisation = "Commune : " + association.commune;
            }

            if (association.departement) {
                if (localisation !== "") {
                    localisation += " · ";
                }
                localisation += "Département : " + association.departement;
            }

            if (association.region) {
                if (localisation !== "") {
                    localisation += " · ";
                }
                localisation += "Région : " + association.region;
            }

            ajouterInformation(
                listeInformations,
                "Localisation",
                localisation
            );
        }

        if (association["date-creation"] || association.annee) {
            ajouterInformation(
                listeInformations,
                "Date de création",
                association["date-creation"] || association.annee
            );
        }

        if (association.membres !== null && association.membres !== undefined) {
            ajouterInformation(
                listeInformations,
                "Nombre de membres",
                association.membres
            );
        }

        const contact = association.contact || {};
        if (contact.nom) {
            ajouterInformation(listeInformations, "Contact", contact.nom);
        }

        if (listeInformations.children.length > 0) {
            sectionInformations.appendChild(listeInformations);
            conteneur.appendChild(sectionInformations);
        }

        // On ajoute les activités, si l'association en possède.
        if (Array.isArray(association.activites) && association.activites.length > 0) {
            const sectionActivites = document.createElement("section");
            sectionActivites.className = "detail-panel";
            ajouterTexte(sectionActivites, "h2", "Activités");
            const listeActivites = document.createElement("ul");
            listeActivites.className = "detail-activities";

            for (let i = 0; i < association.activites.length; i++) {
                const activite = association.activites[i];
                const elementActivite = document.createElement("li");
                ajouterTexte(
                    elementActivite,
                    "h3",
                    activite.nom || "Activité"
                );

                if (activite.description) {
                    ajouterTexte(elementActivite, "p", activite.description);
                }

                listeActivites.appendChild(elementActivite);
            }

            sectionActivites.appendChild(listeActivites);
            conteneur.appendChild(sectionActivites);
        }

        const listeLiens = document.createElement("ul");
        listeLiens.className = "detail-links";
        let nombreLiens = 0;
        const email = association.email || contact.email;
        const telephone = association.telephone || contact.telephone;

        if (email) {
            ajouterLien(
                listeLiens,
                "E-mail",
                "mailto:" + email,
                email
            );
            nombreLiens++;
        }

        if (telephone) {
            ajouterLien(
                listeLiens,
                "Téléphone",
                "tel:" + telephone,
                telephone
            );
            nombreLiens++;
        }

        // On accepte les réseaux sociaux rangés dans les deux formats du JSON.
        let reseauxSociaux = association["reseaux-sociaux"];
        if (
            !reseauxSociaux ||
            typeof reseauxSociaux !== "object" ||
            Object.keys(reseauxSociaux).length === 0
        ) {
            reseauxSociaux = contact["reseaux-sociaux"];
        }

        if (reseauxSociaux && typeof reseauxSociaux === "object") {
            for (const nomReseau in reseauxSociaux) {
                const adresse = reseauxSociaux[nomReseau];

                if (typeof adresse === "string" && adresse !== "") {
                    ajouterLien(listeLiens, nomReseau, adresse, nomReseau);
                    nombreLiens++;
                }
            }
        }

        if (association["site-web"]) {
            ajouterLien(
                listeLiens,
                "Site officiel",
                association["site-web"],
                "Consulter le site officiel"
            );
            nombreLiens++;
        }

        if (nombreLiens > 0) {
            const sectionContact = document.createElement("section");
            sectionContact.className = "detail-panel";
            ajouterTexte(sectionContact, "h2", "Contact et liens");
            sectionContact.appendChild(listeLiens);
            conteneur.appendChild(sectionContact);
        }
    } catch (erreur) {
        console.error("Erreur lors du chargement des détails :", erreur);
        ajouterMessage(
            conteneur,
            "Impossible de charger les détails de l'association."
        );
        conteneur.classList.add("detail-error");
        conteneur.setAttribute("aria-busy", "false");
    }
}
