// Gestion de la barre de navigation de toutes les pages
document.addEventListener('DOMContentLoaded', async () => {
    const navbarContainer = document.querySelector('.navbar-container');

    if (navbarContainer) {
        try {
            const response = await fetch("navbar.html");
            if (!response.ok) {
                throw new Error("Impossible de charger la barre de navigation.");
            }

            navbarContainer.innerHTML = await response.text();

            // Détection de la page actuelle pour mettre en surbrillance le lien actif
            const currentPage = window.location.pathname.split('/').pop();

            // Sélectionne tous les liens de navigation et ajoute la classe 'active' au lien correspondant à la page actuelle
            const navLinks = navbarContainer.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                if (link.getAttribute('href') === currentPage) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        } catch (error) {
            console.error(error);
            navbarContainer.innerHTML = '<p>Erreur lors du chargement de la barre de navigation.</p>';
        }
    }


});