(function () {
  var App = window.App;
  var ui = App.ui;
  var el = ui.el;
  var root = document.getElementById("app");
  var cleanup = null;

  var routes = {
    "": { tab: "home", screen: ui.home },
    theory: { tab: "theory", screen: ui.theory },
    geo: { tab: "theory", screen: ui.geo },
    quiz: { tab: "quiz", screen: ui.quiz },
    wrong: { tab: "quiz", screen: ui.wrong },
    bookmarks: { tab: "quiz", screen: ui.bookmarks },
    exam: { tab: "exam", screen: ui.exam }
  };

  function show() {
    // "#/theory/geo-1/절" → ["theory", "geo-1", "절"]
    var parts = location.hash.replace(/^#\/?/, "").split("/");
    var route = routes.hasOwnProperty(parts[0]) ? routes[parts[0]] : routes[""];
    // 시험 중에 다른 화면으로 가면 확인을 받는다. 취소하면 주소를 되돌리고 시험 화면은 그대로 둔다
    if (ui.exam.isRunning()) {
      if (route.screen === ui.exam) return;
      if (!ui.exam.confirmLeave()) {
        location.hash = "#/exam";
        return;
      }
    }
    if (cleanup) cleanup();
    root.replaceChildren();
    window.scrollTo(0, 0);
    ui.nav.setActive(route.tab);
    cleanup = route.screen.render(root, parts.slice(1)) || null;
  }

  // 주소의 #은 화면 전환에 쓰므로 건너뛰기는 초점만 옮긴다
  document.querySelector(".skip").addEventListener("click", function (event) {
    event.preventDefault();
    root.focus();
  });

  ui.nav.mount(document.getElementById("top"), document.getElementById("tabs"));
  window.addEventListener("hashchange", show);
  show();

  // 설치와 오프라인은 웹에서만 켠다. file://에서는 콘솔 오류가 나므로 하지 않는다
  if (/^https?:$/.test(location.protocol)) {
    document.head.append(el("link", { rel: "manifest", href: "manifest.webmanifest" }));
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () {
        // 등록하지 못해도 온라인에서는 그대로 쓸 수 있다
      });
    }
  }
})();
