(function () {
  window.App = window.App || {};
  window.App.ui = window.App.ui || {};

  // el("a", { href: "#/" }, "홈") 형태. 글자는 textContent로만 들어간다
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      node.setAttribute(key, attrs[key]);
    });
    [].concat(children == null ? [] : children).forEach(function (child) {
      node.append(child);
    });
    return node;
  }

  function header(title) {
    return [
      el("a", { href: "#/", "class": "back" }, "← 홈"),
      el("h1", {}, title)
    ];
  }

  window.App.ui.el = el;
  window.App.ui.header = header;
})();
