(function () {
  var ui = window.App.ui;

  var modes = [
    { id: "none", label: "모두 보기" },
    { id: "name", label: "시·군 가리기" },
    { id: "places", label: "장소 가리기" }
  ];

  function cell(text, hidden) {
    var td = ui.el("td");
    if (!hidden) {
      td.append(text);
      return td;
    }
    var button = ui.el("button", { type: "button" }, "눌러서 보기");
    button.addEventListener("click", function () {
      td.replaceChildren(text);
    });
    td.append(button);
    return td;
  }

  function table(headings, rows) {
    var el = ui.el;
    return el("table", {}, [
      el("thead", {}, el("tr", {}, headings.map(function (h) {
        return el("th", { scope: "col" }, h);
      }))),
      el("tbody", {}, rows)
    ]);
  }

  ui.geo = {
    render: function (root) {
      var el = ui.el;
      var data = window.GEO;
      var body = el("div", { "class": "memo" });

      function draw(mode) {
        body.replaceChildren(
          el("h2", {}, "시·군별 핵심 장소"),
          table(["시·군", "장소"], data.regions.map(function (r) {
            return el("tr", {}, [cell(r.name, mode === "name"), cell(r.places, mode === "places")]);
          })),
          el("h2", {}, "고속도로가 지나는 주요 지역"),
          table(["노선", "지역"], data.highways.map(function (h) {
            return el("tr", {}, [cell(h.name, mode === "name"), cell(h.areas, mode === "places")]);
          }))
        );
      }

      var buttons = modes.map(function (mode, index) {
        var button = el("button", { type: "button", "aria-pressed": String(index === 0) }, mode.label);
        button.addEventListener("click", function () {
          buttons.forEach(function (other) {
            other.setAttribute("aria-pressed", String(other === button));
          });
          draw(mode.id);
        });
        return button;
      });

      draw("none");
      root.append(
        el("a", { href: "#/theory", "class": "back" }, "이론 목록으로"),
        el("h1", {}, "경남 지리 암기표"),
        el("p", { "class": "note" }, "공식 출제 목록이 아닌 학습용 정리입니다. 지도를 보며 위치와 함께 외우세요."),
        el("p", { "class": "note" }, "주의: " + data.caution),
        el("div", { "class": "toggles segmented", role: "group", "aria-label": "가리기" }, buttons),
        body
      );
    }
  };
})();
