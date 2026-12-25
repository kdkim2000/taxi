// 상단 막대(글자 크기, 어둡게)와 메뉴
(function () {
  var App = window.App;
  var el = App.ui.el;
  var html = document.documentElement;

  var tabs = [
    { id: "home", label: "홈", href: "#/" },
    { id: "theory", label: "이론", href: "#/theory" },
    { id: "quiz", label: "문제풀기", href: "#/quiz" },
    { id: "exam", label: "모의고사", href: "#/exam" }
  ];
  var sizes = ["보통", "크게", "아주 크게"];
  var links = {};
  var sizeButton;
  var themeButton;

  function isDark() {
    var theme = App.store.load().theme;
    if (theme) return theme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function getScale() {
    var scale = App.store.load().fontScale;
    return sizes[scale - 1] ? scale : 1;
  }

  function apply() {
    var data = App.store.load();
    html.setAttribute("data-scale", getScale());
    if (data.theme) html.setAttribute("data-theme", data.theme);
    sizeButton.textContent = "글자 " + sizes[getScale() - 1];
    themeButton.textContent = isDark() ? "밝게" : "어둡게";
  }

  function setScale(step) {
    App.store.setFontScale(step);
    apply();
  }

  function mount(header, nav) {
    sizeButton = el("button", { type: "button", "class": "tool" });
    themeButton = el("button", { type: "button", "class": "tool" });

    sizeButton.addEventListener("click", function () {
      setScale((getScale() % sizes.length) + 1);
    });
    themeButton.addEventListener("click", function () {
      App.store.setTheme(isDark() ? "light" : "dark");
      apply();
    });

    header.append(
      el("a", { href: "#/", "class": "brand" }, "경남 택시자격"),
      el("div", { "class": "tools" }, [sizeButton, themeButton])
    );
    tabs.forEach(function (tab) {
      links[tab.id] = el("a", { href: tab.href }, tab.label);
      nav.append(links[tab.id]);
    });
    apply();
  }

  function setActive(id) {
    Object.keys(links).forEach(function (key) {
      if (key === id) links[key].setAttribute("aria-current", "page");
      else links[key].removeAttribute("aria-current");
    });
  }

  App.ui.nav = { mount: mount, setActive: setActive, sizes: sizes, getScale: getScale, setScale: setScale };
})();
