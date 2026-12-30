// Ce fichier est le point de départ des fonctions de l'annuaire.
// Les détails de chaque fonctionnalité se trouvent dans des fichiers séparés.
import { chargerAssociations } from "./recherche.js";
import {
    afficherFavoris,
    afficherDetailsAssociation
} from "./affichage.js";
import { initialiserFormulaireAssociation } from "./formulaire.js";

// Quand la page est prête, on démarre les fonctions qui la concernent.
document.addEventListener("DOMContentLoaded", function () {
    chargerAssociations();
    afficherFavoris();
    afficherDetailsAssociation();
    initialiserFormulaireAssociation();
});
