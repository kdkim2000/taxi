(function () {
  var App = window.App;
  var el = App.ui.el;

  function continueLink() {
    var all = App.ui.theory.availableChapters();
    var last = App.store.load().lastChapter;
    var saved = all.find(function (item) { return item.chapter.id === last; });
    var target = saved || all[0];
    if (!target) return el("p", {}, "아직 읽을 수 있는 이론이 없습니다.");
    return el("a", { href: "#/theory/" + target.chapter.id, "class": "continue subject-" + target.subject.id }, [
      el("strong", {}, saved ? "이어서 공부하기" : "공부 시작하기"),
      el("span", {}, target.subject.name + " " + target.number + "장 " + target.chapter.title)
    ]);
  }

  App.ui.home = {
    render: function (root) {
      var config = App.config;
      var total = config.subjects.reduce(function (sum, s) { return sum + s.examCount; }, 0);
      var available = App.ui.theory.availableChapters();

      root.append(
        el("h1", {}, "택시운전자격 필기 준비"),
        continueLink(),
        el("p", { "class": "note" }, "실제 시험은 " + total + "문항을 " + config.examMinutes + "분 동안 풀고, " + config.passScore + "문항 이상 맞히면 합격입니다."),
        el("h2", {}, "시험 과목"),
        el("ul", { "class": "subjects" }, config.subjects.map(function (subject) {
          var ready = available.filter(function (item) { return item.subject.id === subject.id; }).length;
          return el("li", { "class": "subject-" + subject.id }, el("a", { href: "#/theory" }, [
            el("span", {}, subject.name),
            el("small", {}, "시험 " + subject.examCount + "문항, " + (ready ? "이론 " + ready + "개 장" : "준비 중"))
          ]));
        }))
      );
      if (!App.store.isPersistent()) {
        root.append(el("p", { "class": "tip" }, "이 브라우저에서는 기록을 저장할 수 없습니다. 창을 닫으면 설정과 기록이 사라집니다."));
      }
    }
  };
})();
