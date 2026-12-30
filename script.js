// Cette fonction affiche la barre de navigation de chaque page.
document.addEventListener("DOMContentLoaded", function () {
  const navbarContainer = document.querySelector(".navbar-container");

  // Certaines pages peuvent ne pas avoir de barre de navigation.
  if (!navbarContainer) {
    return;
  }

  navbarContainer.innerHTML = `
        <div class="navbar">
          <div class="logo">UGB<br>Associations</div>
          <nav>
            <ul>
              <li><a href="index.html" class="nav-link">Accueil</a></li>
              <li><a href="categories.html" class="nav-link">Catégories</a></li>
              <li><a href="favoris.html" class="nav-link">Favoris</a></li>
              <li><a href="apropos.html" class="nav-link">À propos</a></li>
              <li><a href="contact.html" class="nav-link">Contact</a></li>
            </ul>
          </nav>
        </div>
      `;

  // On récupère le nom de la page ouverte dans l'adresse du navigateur.
  const morceauxAdresse = window.location.pathname.split("/");
  let pageActuelle = morceauxAdresse[morceauxAdresse.length - 1];

  if (pageActuelle === "") {
    pageActuelle = "index.html";
  }

  // On colore le lien qui correspond à la page actuellement ouverte.
  const liensNavigation = navbarContainer.querySelectorAll(".nav-link");

  for (let i = 0; i < liensNavigation.length; i++) {
    const lien = liensNavigation[i];

    if (lien.getAttribute("href") === pageActuelle) {
      lien.classList.add("active");
    } else {
      lien.classList.remove("active");
    }
  }
});
