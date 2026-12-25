(function () {
  var ui = window.App.ui;
  var root = document.getElementById("app");
  var routes = {
    "#/": ui.home,
    "#/geo": ui.geo
  };
  var cleanup = null;

  function show() {
    var screen = routes[location.hash] || ui.home;
    if (cleanup) cleanup();
    root.replaceChildren();
    cleanup = screen.render(root) || null;
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", show);
  show();
})();
