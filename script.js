// Gestion de la barre de navigation de toutes les pages
document.addEventListener("DOMContentLoaded", async () => {
  const navbarContainer = document.querySelector(".navbar-container");

  if (navbarContainer) {
    navbarContainer.innerHTML = `
        <div class="navbar">
          <div class="logo">UGB<br>Associations</div>
          <nav>
            <ul>
              <li><a href="index.html" class="nav-link">Accueil</a></li>
              <li><a href="categories.html" class="nav-link">Catégories</a></li>
              <li><a href="apropos.html" class="nav-link">À propos</a></li>
              <li><a href="contact.html" class="nav-link">Contact</a></li>
            </ul>
          </nav>
        </div>
      `;

    // Détection de la page actuelle pour mettre en surbrillance le lien actif
    const currentPage =
      window.location.pathname.split("/").pop() || "index.html";

    // Sélectionne tous les liens de navigation et ajoute la classe 'active' au lien correspondant à la page actuelle
    const navLinks = navbarContainer.querySelectorAll(".nav-link");
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === currentPage) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }
});

// Affichage des catégories par le bouton de filtrage sur la page d'accueil
function toggleCategorySelect() {
  const categorySelect = document.getElementById("categorie-select");
  if (categorySelect.style.display === "none") {
    categorySelect.style.display = "block";
  } else {
    categorySelect.style.display = "none";
  }
}

// Gestion de l'aperçu du logo dans le formulaire de création d'association
document.addEventListener("DOMContentLoaded", () => {
  const logoInput = document.getElementById("logo");
  const logoPreview = document.getElementById("logo-preview");

  logoInput.addEventListener("change", function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        logoPreview.src = e.target.result;
        logoPreview.style.display = "block";
      };
      reader.readAsDataURL(file);
    } else {
      logoPreview.src = "#";
      logoPreview.style.display = "none";
    }
  });
});
