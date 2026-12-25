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

  function meter(done, total) {
    return el("progress", { max: total || 1, value: done, "aria-label": total + "문제 중 " + done + "문제 풂" });
  }

  function summary(item) {
    return item.solved + " / " + item.total + "문제 풂" +
      (item.solved ? ", 정답률 " + App.progress.percent(item.correct, item.solved) + "%" : "");
  }

  function add(items) {
    return items.reduce(function (sum, item) {
      return { total: sum.total + item.total, solved: sum.solved + item.solved, correct: sum.correct + item.correct };
    }, { total: 0, solved: 0, correct: 0 });
  }

  // 진도, 정답률, 마지막 모의고사를 한눈에
  function tiles(overall) {
    var exams = App.store.load().exams.filter(function (e) { return e && typeof e.total === "number"; });
    var last = exams[exams.length - 1];
    var items = [
      ["진도", App.progress.percent(overall.solved, overall.total || 1) + "%"],
      ["정답률", overall.solved ? App.progress.percent(overall.correct, overall.solved) + "%" : "–"],
      ["최근 모의", last ? last.total + "점" : "–"]
    ];
    return el("dl", { "class": "stats" }, items.map(function (item) {
      return el("div", {}, [el("dt", {}, item[0]), el("dd", {}, item[1])]);
    }));
  }

  // 저장한 날짜("2026-12-25")를 기기의 날짜 표기로
  function day(text) {
    var date = new Date(String(text) + "T00:00:00");
    return isNaN(date) ? String(text) : new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(date);
  }

  function weakSection(stats) {
    var weak = App.progress.weakChapters(stats, 5, 3);
    var body = weak.length
      ? el("ul", { "class": "weak" }, weak.map(function (id) {
          var found = App.ui.quiz.findChapter(id);
          var name = found.subject.name + " " + found.number + "장 " + found.chapter.title;
          return el("li", { "class": "subject-" + found.subject.id }, [
            el("p", {}, [el("strong", {}, name), el("small", {}, "정답률 " + App.progress.percent(stats[id].correct, stats[id].solved) + "%")]),
            el("div", { "class": "shortcuts" }, [
              el("a", { href: "#/theory/" + id, "class": "button" }, "이론 보기"),
              el("a", { href: "#/quiz/" + id, "class": "button" }, "문제 풀기")
            ])
          ]);
        }))
      : el("p", { "class": "note" }, "한 장에서 5문제 이상 풀고 틀린 문제가 있으면 여기에 나옵니다.");
    return [el("h2", {}, "취약 장"), body];
  }

  function examSection() {
    // 모양이 다른 기록은 건너뛰고, 최신을 위에 둔다
    var exams = App.store.load().exams.filter(function (e) {
      return e && typeof e.total === "number" && e.bySubject;
    }).reverse();
    var body = exams.length
      ? el("ul", { "class": "exams" }, exams.map(function (exam) {
          var passed = exam.total >= App.config.passScore;
          return el("li", { "class": passed ? "pass" : "fail" }, [
            el("p", {}, [
              el("strong", {}, (passed ? "✓ 합격 " : "✕ 불합격 ") + exam.total + "점"),
              el("span", {}, day(exam.date))
            ]),
            el("small", {}, App.config.subjects.map(function (s) {
              return s.short + " " + (exam.bySubject[s.id] || 0) + "/" + s.examCount;
            }).join(", "))
          ]);
        }))
      : el("p", { "class": "note" }, "모의고사를 제출하면 결과가 여기에 남습니다.");
    return [el("h2", {}, "최근 모의고사 결과"), body];
  }

  function subjectRow(subject, stats, ready) {
    var chapters = subject.chapters.filter(function (c) { return stats[c.id]; });
    var total = add(chapters.map(function (c) { return stats[c.id]; }));
    var head = el("a", { href: chapters.length ? "#/quiz" : "#/theory" }, [
      el("span", {}, subject.name),
      el("small", {}, "시험 " + subject.examCount + "문항, " + (chapters.length ? summary(total) : ready ? "이론 " + ready + "개 장" : "준비 중"))
    ]);
    if (!chapters.length) return el("li", { "class": "subject-" + subject.id }, head);

    var details = el("details", { "class": "chapter-progress" }, [
      el("summary", {}, "장별 진도"),
      el("ul", {}, chapters.map(function (chapter) {
        return el("li", {}, el("a", { href: "#/quiz/" + chapter.id }, [
          el("span", {}, chapter.title),
          meter(stats[chapter.id].solved, stats[chapter.id].total),
          el("small", {}, summary(stats[chapter.id]))
        ]));
      }))
    ]);
    if (total.solved) details.setAttribute("open", "");
    return el("li", { "class": "subject-" + subject.id }, [head, details]);
  }

  App.ui.home = {
    render: function (root) {
      var config = App.config;
      var examTotal = config.subjects.reduce(function (sum, s) { return sum + s.examCount; }, 0);
      var available = App.ui.theory.availableChapters();
      var stats = App.progress.chapterStats(window.QUESTIONS || [], App.store.load().solved);
      var overall = add(Object.keys(stats).map(function (id) { return stats[id]; }));

      var reset = el("button", { type: "button", "class": "reset" }, "기록 초기화");
      reset.addEventListener("click", function () {
        if (!window.confirm("푼 문제, 오답노트, 북마크, 모의고사 결과를 모두 지울까요? 되돌릴 수 없습니다.")) return;
        App.store.reset();
        App.ui.solve.discard("");
        App.ui.exam.discard();
        root.replaceChildren();
        App.ui.home.render(root);
      });

      root.append(
        el("h1", {}, "택시운전자격 필기 준비"),
        continueLink(),
        tiles(overall),
        el("p", { "class": "note" }, "실제 시험은 " + examTotal + "문항을 " + config.examMinutes + "분 동안 풀고, " + config.passScore + "문항 이상 맞히면 합격입니다."),
        el("h2", {}, "전체 진도"),
        el("div", { "class": "overall" }, [meter(overall.solved, overall.total), el("p", {}, summary(overall))])
      );
      root.append.apply(root, weakSection(stats));
      root.append.apply(root, examSection());
      root.append(
        el("h2", {}, "시험 과목"),
        el("ul", { "class": "subjects" }, config.subjects.map(function (subject) {
          var ready = available.filter(function (item) { return item.subject.id === subject.id; }).length;
          return subjectRow(subject, stats, ready);
        })),
        reset
      );
      if (!App.store.isPersistent()) {
        root.append(el("p", { "class": "tip" }, "이 브라우저에서는 기록을 저장할 수 없습니다. 창을 닫으면 설정과 기록이 사라집니다."));
      }
    }
  };
})();
