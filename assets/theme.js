/* Thème : suit le système par défaut ; le bouton force clair ou sombre, choix gardé dans le navigateur.
   Chargé dans <head> sans « defer » : le thème enregistré s'applique avant l'affichage (pas de flash). */
(function () {
  var root = document.documentElement, KEY = "repothernet-theme";
  try { var saved = localStorage.getItem(KEY); if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved); } catch (e) {}
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelector(".theme").addEventListener("click", function () {
      var current = root.getAttribute("data-theme") ||
        (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
      var next = current === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });
})();
