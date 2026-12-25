// 문제 풀이 화면 (장별, 오답노트, 북마크가 함께 쓴다)
(function () {
  var App = window.App;
  var el = App.ui.el;

  // "이론 보기"를 다녀와도 이어 풀 수 있게 메모리에 둔다. 새로고침하면 사라진다
  var sessions = {};
  var listOpen = false; // 문제 목록은 접어 둔다

  function createSession(questions) {
    var ordered = App.quiz.studyOrder(questions, App.store.load().solved);
    return {
      index: 0,
      items: ordered.map(function (q) {
        var mixed = App.quiz.shuffleChoices(q);
        return { question: q, choices: mixed.choices, answer: mixed.answer, picked: null };
      })
    };
  }

  function statusOf(item) {
    if (item.picked === null) return { id: "open", mark: "", label: "안 풂" };
    return item.picked === item.answer
      ? { id: "right", mark: "✓", label: "정답" }
      : { id: "wrong", mark: "✕", label: "오답" };
  }

  // 공식 근거를 찾지 못한 문제의 표시
  function unverifiedNote(question) {
    return question.unverified
      ? el("p", { "class": "note" }, "※ 공식 확인 안 됨: 법령·공공기관 자료로 확인하지 못한 문제입니다.")
      : "";
  }

  function sourceNode(source) {
    return /^https?:\/\//.test(source)
      ? el("a", { href: source, target: "_blank", rel: "noopener" }, "출처 열기")
      : el("span", {}, "출처: 학습용 정리 자료");
  }

  // options: { key, subjectId, questions: 문제 목록을 돌려주는 함수, back: { href, label } }
  function render(root, options) {
    if (!sessions[options.key]) sessions[options.key] = createSession(options.questions());
    var session = sessions[options.key];
    var body = el("div", { "class": "solve subject-" + options.subjectId });
    root.append(body);

    function go(index, focus) {
      if (index < 0 || index >= session.items.length) return;
      session.index = index;
      draw(focus || "question");
    }

    function pick(choice) {
      var item = session.items[session.index];
      if (item.picked !== null) return;
      item.picked = choice;
      App.store.recordAnswer(item.question.id, choice === item.answer);
      draw("next");
    }

    function choiceButton(item, text, i) {
      var answered = item.picked !== null;
      var tag = "";
      var state = "";
      if (answered && i === item.answer) { tag = "✓ 정답"; state = " right"; }
      else if (answered && i === item.picked) { tag = "✕ 내 답"; state = " wrong"; }
      var attrs = { type: "button", "class": "choice" + state };
      if (answered) attrs["aria-disabled"] = "true";
      var button = el("button", attrs, [
        el("span", { "class": "mark" }, String(i + 1)),
        el("span", { "class": "text" }, text),
        tag ? el("strong", {}, tag) : ""
      ]);
      button.addEventListener("click", function () { pick(i); });
      return button;
    }

    function result(item) {
      var q = item.question;
      var right = item.picked === item.answer;
      return el("div", { "class": "result " + (right ? "right" : "wrong") }, [
        el("p", {}, el("strong", {}, right ? "✓ 맞았습니다" : "✕ 틀렸습니다")),
        el("p", {}, q.explanation),
        el("p", { "class": "result-links" }, [
          el("a", { href: "#/theory/" + q.chapter + "/" + q.section, "class": "button" }, "이론 보기"),
          sourceNode(q.source)
        ])
      ]);
    }

    function draw(focus) {
      var item = session.items[session.index];
      var q = item.question;
      var last = session.index === session.items.length - 1;
      var marked = App.store.load().bookmarks.indexOf(q.id) >= 0;
      var solved = session.items.filter(function (it) { return it.picked !== null; });
      var correct = solved.filter(function (it) { return it.picked === it.answer; }).length;

      var star = el("button", { type: "button", "class": "star", "aria-pressed": String(marked) }, marked ? "★ 북마크됨" : "☆ 북마크");
      star.addEventListener("click", function () {
        App.store.toggleBookmark(q.id);
        draw("star");
      });

      var previous = el("button", { type: "button" }, "이전 문제");
      previous.disabled = session.index === 0;
      previous.addEventListener("click", function () { go(session.index - 1); });

      var next = el("button", { type: "button", "class": "button primary" }, "다음 문제");
      next.disabled = last;
      next.addEventListener("click", function () { go(session.index + 1); });

      var restart = el("button", { type: "button" }, "처음부터 다시 풀기");
      restart.addEventListener("click", function () {
        var questions = options.questions();
        if (!questions.length) {
          delete sessions[options.key];
          location.hash = options.back.href;
          return;
        }
        sessions[options.key] = session = createSession(questions);
        draw("question");
      });

      var heading = el("h2", { "class": "question", tabindex: "-1" }, q.question);

      var numbers = session.items.map(function (it, i) {
        var status = statusOf(it);
        var attrs = { type: "button", "class": "number " + status.id, "aria-label": (i + 1) + "번 " + status.label };
        if (i === session.index) attrs["aria-current"] = "step";
        var button = el("button", attrs, [String(i + 1), el("span", {}, status.mark)]);
        button.addEventListener("click", function () { go(i); });
        return button;
      });

      var list = el("details", { "class": "list" }, [
        el("summary", {}, "문제 목록 (푼 문제 " + solved.length + ", 정답 " + correct + ", 오답 " + (solved.length - correct) + ")"),
        el("div", { "class": "numbers" }, numbers),
        el("div", { "class": "shortcuts list" }, [restart, el("a", { href: options.back.href, "class": "button" }, options.back.label)])
      ]);
      if (listOpen) list.setAttribute("open", "");
      list.addEventListener("toggle", function () { listOpen = list.open; });

      body.replaceChildren(
        el("div", { "class": "solve-head" }, [
          el("p", {}, (session.index + 1) + " / " + session.items.length + "번 문제"),
          star
        ]),
        el("progress", { max: session.items.length, value: solved.length, "aria-label": "푼 문제 " + solved.length + "개" }),
        heading,
        unverifiedNote(q),
        el("div", { "class": "choices" }, item.choices.map(function (text, i) { return choiceButton(item, text, i); })),
        el("div", { "aria-live": "polite" }, item.picked === null ? "" : result(item)),
        el("div", { "class": "stepper dock" }, [previous, next]),
        list
      );

      var target = focus === "next" && !last ? next : focus === "star" ? star : focus === "question" || focus === "next" ? heading : null;
      if (target) target.focus({ preventScroll: focus !== "question" });
    }

    function onKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.key >= "1" && event.key <= "4") pick(Number(event.key) - 1);
      else if (event.key === "ArrowLeft") go(session.index - 1);
      else if (event.key === "ArrowRight") go(session.index + 1);
    }

    draw();
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }

  App.ui.solve = {
    render: render,
    sourceNode: sourceNode,
    unverifiedNote: unverifiedNote,
    has: function (key) { return Object.prototype.hasOwnProperty.call(sessions, key); },
    discard: function (prefix) {
      Object.keys(sessions).forEach(function (key) {
        if (key.indexOf(prefix) === 0) delete sessions[key];
      });
    }
  };
})();
