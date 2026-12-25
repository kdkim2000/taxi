// 상단 막대(글자 크기, 어둡게)와 메뉴
(function () {
  var App = window.App;
  var el = App.ui.el;
  var html = document.documentElement;

  var tabs = [
    { id: "home", label: "홈", href: "#/", icon: "M4 11.5 12 4.5l8 7M6 10v9.500h4.5V14h3v5.500H18V10" },
    { id: "theory", label: "이론", href: "#/theory", icon: "M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500Zm0 0v13" },
    { id: "quiz", label: "문제풀기", href: "#/quiz", icon: "M5 4.500h14v15H5zM8.500 9.500l1.500 1.500 3-3M8.500 15.500h7" },
    { id: "exam", label: "모의고사", href: "#/exam", icon: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.500 2M9.500 2.500h5" }
  ];

  function icon(path) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var line = document.createElementNS(ns, "path");
    line.setAttribute("d", path);
    svg.append(line);
    return svg;
  }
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
    // 휴대폰의 상태 막대 색을 바탕색에 맞춘다
    document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark() ? "#000000" : "#f5f5f7");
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
      el("a", { href: "#/", "class": "brand", translate: "no" }, "경남 택시자격"),
      el("div", { "class": "tools" }, [sizeButton, themeButton])
    );
    tabs.forEach(function (tab) {
      links[tab.id] = el("a", { href: tab.href }, [icon(tab.icon), el("span", {}, tab.label)]);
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
