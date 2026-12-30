// Ce fichier s'occupe de vérifier et d'enregistrer le formulaire.
import {
    chargerDonneesAssociations,
    obtenirPropositions,
    enregistrerPropositions
} from "./donnees.js";

// Une description doit avoir au moins 30 caractères.
const LONGUEUR_MIN_DESCRIPTION = 30;

// Cette fonction affiche ou efface l'erreur sous un champ du formulaire.
function afficherErreurChamp(idChamp, message) {
    const champ = document.getElementById(idChamp);
    const messageErreur = document.getElementById(idChamp + "-error");

    if (!champ || !messageErreur) {
        return;
    }

    messageErreur.textContent = message;

    if (message !== "") {
        champ.setAttribute("aria-invalid", "true");
    } else {
        champ.setAttribute("aria-invalid", "false");
    }
}

// Cette fonction vérifie le formulaire et enregistre la proposition.
export function initialiserFormulaireAssociation() {
    const formulaire = document.getElementById("association-form");

    // La page actuelle peut ne pas contenir le formulaire.
    if (!formulaire) {
        return;
    }

    // async permet d'attendre le chargement de l'annuaire avec await.
    formulaire.addEventListener("submit", async function (evenement) {
        // Empêche le navigateur de recharger la page à l'envoi du formulaire.
        evenement.preventDefault();

        const confirmation = document.getElementById("association-success");
        confirmation.textContent = "";

        const nom = document.getElementById("name").value.trim();
        const sigle = document.getElementById("sigle").value.trim();
        const categorie = document.getElementById("category").value;
        const ufr = document.getElementById("ufr").value.trim();
        const description = document.getElementById("description").value.trim();
        const champEmail = document.getElementById("contact_email");
        const email = champEmail.value.trim();
        const telephone = document.getElementById("contact_phone").value.trim();
        const dateCreation = document.getElementById("date-creation").value;
        const champLogo = document.getElementById("logo");
        const logo = champLogo.value.trim();
        let formulaireValide = true;

        // On efface les anciens messages d'erreur avant de vérifier.
        const nomsChamps = [
            "name",
            "sigle",
            "category",
            "ufr",
            "description",
            "contact_email",
            "contact_phone",
            "date-creation",
            "logo"
        ];

        for (let i = 0; i < nomsChamps.length; i++) {
            afficherErreurChamp(nomsChamps[i], "");
        }

        // Vérification des champs obligatoires.
        if (nom === "") {
            afficherErreurChamp("name", "Le nom de l'association est obligatoire.");
            formulaireValide = false;
        }

        if (sigle === "") {
            afficherErreurChamp("sigle", "Le sigle est obligatoire.");
            formulaireValide = false;
        }

        if (categorie === "") {
            afficherErreurChamp("category", "Veuillez choisir une catégorie.");
            formulaireValide = false;
        }

        if (ufr === "") {
            afficherErreurChamp("ufr", "L'UFR est obligatoire.");
            formulaireValide = false;
        }

        if (description.length < LONGUEUR_MIN_DESCRIPTION) {
            afficherErreurChamp(
                "description",
                "La description doit contenir au moins " +
                    LONGUEUR_MIN_DESCRIPTION +
                    " caractères."
            );
            formulaireValide = false;
        }

        // checkValidity vérifie le format attendu par un champ de type e-mail.
        if (email === "" || !champEmail.checkValidity()) {
            afficherErreurChamp(
                "contact_email",
                "Saisissez une adresse e-mail valide."
            );
            formulaireValide = false;
        }

        // On autorise quelques caractères courants dans un numéro de téléphone.
        // On compte ensuite les chiffres : il en faut entre 7 et 15.
        let nombreChiffres = 0;
        for (let i = 0; i < telephone.length; i++) {
            if (telephone.charAt(i) >= "0" && telephone.charAt(i) <= "9") {
                nombreChiffres++;
            }
        }

        const caracteresTelephoneValides = /^\+?[0-9\s().-]+$/.test(telephone);
        if (!caracteresTelephoneValides || nombreChiffres < 7 || nombreChiffres > 15) {
            afficherErreurChamp(
                "contact_phone",
                "Saisissez un numéro valide contenant entre 7 et 15 chiffres."
            );
            formulaireValide = false;
        }

        if (dateCreation === "") {
            afficherErreurChamp(
                "date-creation",
                "La date de création est obligatoire."
            );
            formulaireValide = false;
        }

        // On vérifie que le lien du logo commence par http:// ou https://.
        const logoCommenceCorrectement = /^https?:\/\//i.test(logo);
        if (!champLogo.checkValidity() || !logoCommenceCorrectement) {
            afficherErreurChamp(
                "logo",
                "Saisissez un lien valide commençant par http:// ou https://."
            );
            formulaireValide = false;
        }

        // On arrête ici si au moins un champ n'est pas valide.
        if (!formulaireValide) {
            return;
        }

        let associations;

        // On charge l'annuaire pour vérifier le sigle et choisir un identifiant.
        try {
            associations = await chargerDonneesAssociations();
        } catch (erreur) {
            console.error("Erreur lors du chargement des associations :", erreur);
            confirmation.textContent =
                "Impossible de vérifier le sigle pour le moment. Réessayez.";
            return;
        }

        // On compare le sigle saisi aux sigles déjà présents.
        let sigleDejaUtilise = false;
        for (let i = 0; i < associations.length; i++) {
            const sigleExistant = String(associations[i].sigle || "").toLowerCase();

            if (sigleExistant === sigle.toLowerCase()) {
                sigleDejaUtilise = true;
            }
        }

        if (sigleDejaUtilise) {
            afficherErreurChamp("sigle", "Ce sigle est déjà utilisé.");
            return;
        }

        // On choisit un identifiant supérieur aux identifiants existants.
        let plusGrandIdentifiant = 0;
        for (let i = 0; i < associations.length; i++) {
            const identifiant = Number(associations[i].id);

            if (identifiant > plusGrandIdentifiant) {
                plusGrandIdentifiant = identifiant;
            }
        }

        const nouvelleAssociation = {
            id: plusGrandIdentifiant + 1,
            nom: nom,
            sigle: sigle,
            categorie: categorie,
            UFR: ufr,
            description: description,
            email: email,
            telephone: telephone,
            "date-creation": dateCreation,
            logo: logo,
            statut: "En attente de validation"
        };

        // On ajoute la nouvelle fiche aux propositions enregistrées.
        const propositions = obtenirPropositions();
        propositions.push(nouvelleAssociation);

        try {
            enregistrerPropositions(propositions);
            formulaire.reset();
            confirmation.textContent =
                "Votre proposition est enregistrée. Elle apparaît dans l'annuaire avec le statut « En attente de validation ».";
        } catch (erreur) {
            console.error("Erreur lors de l'enregistrement :", erreur);
            confirmation.textContent =
                "La proposition n'a pas pu être enregistrée dans ce navigateur.";
        }
    });
}
