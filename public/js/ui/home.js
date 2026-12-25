(function () {
  var ui = window.App.ui;

  var menu = [
    { title: "경남 지리 암기", desc: "시·군별 핵심 장소와 고속도로", href: "#/geo" },
    { title: "과목별 학습", desc: "준비 중" },
    { title: "모의고사", desc: "준비 중" },
    { title: "오답노트", desc: "준비 중" }
  ];

  ui.home = {
    render: function (root) {
      var el = ui.el;
      root.append(
        el("h1", {}, "경남 택시운전자격 시험 대비"),
        el("nav", { "class": "menu" }, menu.map(function (item) {
          return el(item.href ? "a" : "span", item.href ? { href: item.href } : {}, [
            item.title,
            el("small", {}, item.desc)
          ]);
        }))
      );
    }
  };
})();
