(function () {
  var App = window.App;
  var ui = App.ui;
  var el = ui.el;
  var root = document.getElementById("app");
  var cleanup = null;

  // 아직 만들지 않은 화면
  function soon(title, text) {
    return {
      render: function (target) {
        target.append(
          el("h1", {}, title),
          el("p", {}, text),
          el("a", { href: "#/theory", "class": "button primary" }, "이론 읽기")
        );
      }
    };
  }

  var routes = {
    "": { tab: "home", screen: ui.home },
    theory: { tab: "theory", screen: ui.theory },
    geo: { tab: "theory", screen: ui.geo },
    quiz: { tab: "quiz", screen: ui.quiz },
    wrong: { tab: "quiz", screen: ui.wrong },
    bookmarks: { tab: "quiz", screen: ui.bookmarks },
    exam: { tab: "exam", screen: soon("모의고사", "실전 모의고사는 준비 중입니다. 먼저 이론을 읽어 두세요.") }
  };

  function show() {
    // "#/theory/geo-1/절" → ["theory", "geo-1", "절"]
    var parts = location.hash.replace(/^#\/?/, "").split("/");
    var route = routes.hasOwnProperty(parts[0]) ? routes[parts[0]] : routes[""];
    if (cleanup) cleanup();
    root.replaceChildren();
    window.scrollTo(0, 0);
    ui.nav.setActive(route.tab);
    cleanup = route.screen.render(root, parts.slice(1)) || null;
  }

  ui.nav.mount(document.getElementById("top"), document.getElementById("tabs"));
  window.addEventListener("hashchange", show);
  show();
})();
