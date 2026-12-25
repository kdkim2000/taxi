// 시험 안내, 모의고사, 결과. 실제 시험 화면은 확인하지 못해 일반적인 CBT를 가정한다
(function () {
  var App = window.App;
  var el = App.ui.el;
  var MARKS = ["①", "②", "③", "④"];

  // 시험과 결과는 메모리에만 둔다. 새로고침하면 사라진다
  var exam = null; // { items, answers, index, endsAt, timer, sheetOpen }
  var result = null; // { score, items, answers, expired }
  var view = null;

  function subjectOf(id) {
    return App.config.subjects.find(function (s) { return s.id === id; });
  }

  function build() {
    return App.quiz.buildExam(window.QUESTIONS || [], App.config.subjects);
  }

  function today() {
    var now = new Date();
    function two(n) { return (n < 10 ? "0" : "") + n; }
    return now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate());
  }

  function remaining() {
    return Math.max(0, Math.ceil((exam.endsAt - Date.now()) / 1000));
  }

  function clock(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function button(label, attrs, onClick) {
    var all = { type: "button" };
    Object.keys(attrs || {}).forEach(function (key) { all[key] = attrs[key]; });
    var node = el("button", all, label);
    node.addEventListener("click", onClick);
    return node;
  }

  // ── 시험 안내 ──

  function showGuide(focusScale) {
    var config = App.config;
    var total = config.subjects.reduce(function (sum, s) { return sum + s.examCount; }, 0);
    var shortage = build().shortage;
    var current = App.ui.nav.getScale();

    var sizes = App.ui.nav.sizes.map(function (label, i) {
      return button(label, { "aria-pressed": String(current === i + 1) }, function () {
        App.ui.nav.setScale(i + 1);
        view.replaceChildren();
        showGuide(i);
      });
    });
    var start = button("시험 시작", { "class": "button primary" }, startExam);
    start.disabled = shortage.length > 0;

    var facts = [
      ["문항 수", total + "문항 (" + config.subjects.map(function (s) { return s.short + " " + s.examCount; }).join(", ") + ")"],
      ["시험 시간", config.examMinutes + "분"],
      ["합격 기준", config.passScore + "문항 이상 정답"]
    ];

    view.append(
      el("h1", {}, "모의고사"),
      el("table", { "class": "facts" }, el("tbody", {}, facts.map(function (row) {
        return el("tr", {}, [el("th", { scope: "row" }, row[0]), el("td", {}, row[1])]);
      }))),
      el("h2", {}, "유의사항"),
      el("ul", {}, [
        "시험 시작을 누르면 시간이 흐르고, 멈출 수 없습니다.",
        "시간이 끝나면 다 풀지 못해도 자동으로 제출합니다.",
        "제출하기 전에는 답을 바꿀 수 있습니다. 안 푼 문제는 오답입니다.",
        "도중에 나가거나 새로고침하면 그 시험은 끝나고 이어 풀 수 없습니다.",
        "화면 구성은 일반적인 컴퓨터 시험을 본뜬 것으로, 실제 시험 화면과 다를 수 있습니다."
      ].map(function (text) { return el("li", {}, text); })),
      el("h2", {}, "글자 크기"),
      el("div", { "class": "segmented", role: "group", "aria-label": "글자 크기" }, sizes)
    );
    if (shortage.length) {
      view.append(el("div", { "class": "tip" }, [
        el("p", {}, el("strong", {}, "문제가 모자라 아직 시험을 시작할 수 없습니다.")),
        el("ul", {}, shortage.map(function (s) { return el("li", {}, s.name + ": " + s.lack + "문제 부족"); })),
        el("p", {}, el("a", { href: "#/quiz" }, "지금 있는 문제 풀러 가기"))
      ]));
    }
    view.append(el("div", { "class": "pager" }, start));
    if (focusScale !== undefined) sizes[focusScale].focus({ preventScroll: true });
  }

  // ── 시험 화면 ──

  function warn(event) {
    event.preventDefault();
    event.returnValue = "";
  }

  // 화면이 꺼졌다 켜져도 끝나는 시각으로 계산하므로 시간이 밀리지 않는다
  function tick() {
    if (!exam) return;
    var left = remaining();
    exam.time.textContent = clock(left);
    exam.time.classList.toggle("soon", left <= 300);
    if (!left) finish(true);
  }

  // 진행 중인 시험을 치운다
  function end() {
    window.clearInterval(exam.timer);
    window.removeEventListener("beforeunload", warn);
    document.removeEventListener("visibilitychange", tick);
    document.body.classList.remove("in-exam");
    exam = null;
  }

  function startExam() {
    var built = build();
    if (built.shortage.length) {
      view.replaceChildren();
      showGuide();
      return;
    }
    exam = {
      items: built.questions.map(function (q) {
        var mixed = App.quiz.shuffleChoices(q);
        return {
          id: q.id, subject: q.subject, chapter: q.chapter, section: q.section,
          question: q.question, explanation: q.explanation, source: q.source, unverified: q.unverified,
          choices: mixed.choices, answer: mixed.answer
        };
      }),
      answers: {},
      index: 0,
      sheetOpen: false,
      endsAt: Date.now() + App.config.examMinutes * 60000
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", tick);
    exam.timer = window.setInterval(tick, 250);
    showExam();
  }

  function unanswered() {
    return exam.items.filter(function (item) { return exam.answers[item.id] === undefined; }).length;
  }

  function showExam() {
    document.body.classList.add("in-exam");
    view.replaceChildren();
    window.scrollTo(0, 0);

    var subjectName = el("p", { "class": "exam-subject" });
    var count = el("p", {});
    exam.time = el("strong", { role: "timer" }, clock(remaining()));
    var scale = button("", { "class": "tool" }, function () {
      App.ui.nav.setScale((App.ui.nav.getScale() % App.ui.nav.sizes.length) + 1);
      label();
      measure();
    });
    function label() { scale.textContent = "글자 " + App.ui.nav.sizes[App.ui.nav.getScale() - 1]; }
    label();

    var bar = el("progress", { max: exam.items.length, value: 0, "aria-label": "푼 문항" });
    var head = el("div", { "class": "exam-head" }, [
      subjectName,
      el("p", { "class": "exam-time" }, ["남은 시간 ", exam.time]),
      count,
      el("div", { "class": "tools" }, [scale, button("나가기", { "class": "tool" }, function () {
        if (!confirmLeave()) return;
        view.replaceChildren();
        window.scrollTo(0, 0);
        showGuide();
      })]),
      bar
    ]);
    var question = el("div", { "class": "exam-question" });
    var sheet = el("div", { "class": "sheet" });
    var body = el("div", { "class": "exam" }, [head, el("div", { "class": "exam-body" }, [question, sheet])]);
    view.append(body);

    // 옆의 답안 표기란이 윗줄에 가리지 않게 높이를 알려준다
    function measure() {
      body.style.setProperty("--head", head.offsetHeight + 8 + "px");
    }

    function go(index) {
      if (index < 0 || index >= exam.items.length) return;
      exam.index = index;
      exam.sheetOpen = false;
      draw();
      window.scrollTo(0, 0);
      var heading = question.querySelector(".question");
      heading.focus({ preventScroll: true });
    }

    function pick(choice) {
      if (!remaining()) return finish(true);
      exam.answers[exam.items[exam.index].id] = choice;
      draw();
      question.querySelectorAll(".choice")[choice].focus({ preventScroll: true });
    }

    function toggleSheet() {
      exam.sheetOpen = !exam.sheetOpen;
      draw();
      window.scrollTo(0, 0);
    }

    function submit() {
      var left = unanswered();
      var message = left ? "안 푼 문제가 " + left + "개 있습니다. 안 푼 문제는 오답입니다. 제출할까요?" : "모두 풀었습니다. 제출할까요?";
      if (!remaining()) return finish(true);
      if (window.confirm(message) && exam) finish(!remaining());
    }

    function draw() {
      var item = exam.items[exam.index];
      var picked = exam.answers[item.id];
      var subject = subjectOf(item.subject);
      var last = exam.index === exam.items.length - 1;

      body.className = "exam subject-" + subject.id + (exam.sheetOpen ? " sheet-open" : "");
      subjectName.textContent = subject.name;
      count.textContent = "안 푼 문항 " + unanswered() + " / " + exam.items.length;
      bar.value = exam.items.length - unanswered();

      var choices = item.choices.map(function (text, i) {
        return button([
          el("span", { "class": "mark" }, String(i + 1)),
          el("span", { "class": "text" }, text),
          picked === i ? el("strong", {}, "✓ 선택") : ""
        ], { "class": "choice", "aria-pressed": String(picked === i) }, function () { pick(i); });
      });

      var previous = button("이전 문제", {}, function () { go(exam.index - 1); });
      previous.disabled = exam.index === 0;
      var next = button("다음 문제", { "class": "button primary" }, function () { go(exam.index + 1); });
      next.disabled = last;

      question.replaceChildren(
        el("div", { "class": "solve-head" }, el("p", {}, (exam.index + 1) + " / " + exam.items.length + "번 문제")),
        el("h1", { "class": "question", tabindex: "-1" }, item.question),
        el("div", { "class": "choices" }, choices),
        el("div", { "class": "stepper dock" }, [
          previous,
          next,
          button("답안 표기란", { "class": "sheet-toggle" }, toggleSheet),
          button("제출", {}, submit)
        ])
      );

      var numbers = exam.items.map(function (it, i) {
        var answer = exam.answers[it.id];
        var done = answer !== undefined;
        var attrs = {
          "class": "number " + (done ? "done" : "open"),
          "aria-label": (i + 1) + "번 문제, " + (done ? "고른 답 " + (answer + 1) + "번" : "안 풂")
        };
        if (i === exam.index) attrs["aria-current"] = "step";
        return button([el("span", {}, String(i + 1)), el("span", {}, done ? MARKS[answer] : "-")], attrs, function () { go(i); });
      });
      var scrolled = sheet.scrollTop;
      sheet.replaceChildren(
        el("h2", {}, "답안 표기란"),
        el("p", { "class": "legend" }, [el("span", { "class": "done" }, "푼 문제"), el("span", {}, "안 푼 문제")]),
        el("div", { "class": "numbers" }, numbers),
        el("div", { "class": "pager" }, [
          button("문제로 돌아가기", { "class": "sheet-close" }, toggleSheet),
          button("제출", {}, submit)
        ])
      );
      sheet.scrollTop = scrolled;
    }

    draw();
    measure();
    question.querySelector(".question").focus({ preventScroll: true });
  }

  // 나가도 되는지 묻고, 그러겠다면 시험을 버린다. 그 사이 시간이 끝났으면 나가지 않고 제출한다
  function confirmLeave() {
    var leave = window.confirm("시험을 그만두고 나갈까요? 답안은 저장되지 않고 이어 풀 수 없습니다.");
    if (!remaining()) {
      finish(true);
      return false;
    }
    if (leave) end();
    return leave;
  }

  // ── 채점과 결과 ──

  function finish(expired) {
    var score = App.quiz.grade(exam.items, exam.answers, App.config.passScore);
    result = { score: score, items: exam.items, answers: exam.answers, expired: expired };
    exam.items.forEach(function (item) {
      if (exam.answers[item.id] === undefined) App.store.addWrong(item.id);
      else App.store.recordAnswer(item.id, exam.answers[item.id] === item.answer);
    });
    App.store.addExam({ date: today(), total: score.total, bySubject: score.bySubject });
    end();
    view.replaceChildren();
    showResult();
  }

  function miss(item, number) {
    var picked = result.answers[item.id];
    return el("li", { "class": "subject-" + item.subject }, [
      el("p", {}, el("strong", {}, number + "번. " + item.question)),
      el("p", {}, picked === undefined ? "✕ 안 풂" : "✕ 내 답: " + item.choices[picked]),
      el("p", {}, "✓ 정답: " + item.choices[item.answer]),
      App.ui.solve.unverifiedNote(item),
      el("p", {}, item.explanation),
      el("p", { "class": "result-links" }, [
        el("a", { href: "#/theory/" + item.chapter + "/" + item.section, "class": "button" }, "이론 보기"),
        App.ui.solve.sourceNode(item.source)
      ])
    ]);
  }

  function showResult() {
    var score = result.score;
    var misses = [];
    result.items.forEach(function (item, i) {
      if (score.wrong.indexOf(item.id) >= 0) misses.push(miss(item, i + 1));
    });
    var heading = el("h1", { tabindex: "-1" }, "모의고사 결과");

    view.append(
      heading,
      result.expired ? el("p", { "class": "tip" }, "시험 시간이 끝나 자동으로 제출했습니다.") : "",
      el("div", { "class": "verdict " + (score.passed ? "pass" : "fail") }, [
        el("p", {}, el("strong", {}, score.passed ? "✓ 합격" : "✕ 불합격")),
        el("p", {}, "총점 " + score.total + " / " + result.items.length + " (합격 " + App.config.passScore + "문항 이상)")
      ]),
      el("h2", {}, "과목별 점수"),
      el("table", { "class": "facts" }, el("tbody", {}, App.config.subjects.map(function (s) {
        return el("tr", {}, [el("th", { scope: "row" }, s.short), el("td", {}, (score.bySubject[s.id] || 0) + " / " + s.examCount)]);
      }))),
      el("h2", {}, "틀린 문제 " + misses.length + "개"),
      el("p", { "class": "note" }, misses.length
        ? "틀린 문제는 오답노트에 넣었습니다. 해설은 학습용이며 실제 시험에는 없을 수 있습니다."
        : "모두 맞혔습니다."),
      el("ul", { "class": "misses" }, misses),
      el("div", { "class": "pager" }, [
        button("시험 안내로 돌아가기", { "class": "button primary" }, function () {
          result = null;
          view.replaceChildren();
          window.scrollTo(0, 0);
          showGuide();
        }),
        el("a", { href: "#/", "class": "button" }, "홈으로")
      ])
    );
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }

  App.ui.exam = {
    render: function (root) {
      view = root;
      if (result) showResult();
      else showGuide();
    },
    isRunning: function () { return exam !== null; },
    confirmLeave: confirmLeave,
    discard: function () { result = null; }
  };
})();
