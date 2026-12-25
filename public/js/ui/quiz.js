// 문제풀기: 장 목록, 오답노트, 북마크. 풀이는 solve.js에 넘긴다
(function () {
  var App = window.App;
  var el = App.ui.el;

  function all() {
    return window.QUESTIONS || [];
  }

  function questionsOf(chapterId) {
    return all().filter(function (q) { return q.chapter === chapterId; });
  }

  // 저장된 ID 목록에 있는 문제. 데이터에서 사라진 ID는 빠진다
  function saved(kind, subjectId) {
    var ids = App.store.load()[kind];
    return all().filter(function (q) {
      return ids.indexOf(q.id) >= 0 && (!subjectId || q.subject === subjectId);
    });
  }

  function findChapter(chapterId) {
    var found = null;
    App.config.subjects.forEach(function (subject) {
      subject.chapters.forEach(function (chapter, index) {
        if (chapter.id === chapterId) found = { subject: subject, chapter: chapter, number: index + 1 };
      });
    });
    return found;
  }

  function renderList(root) {
    var stats = App.progress.chapterStats(all(), App.store.load().solved);
    root.append(
      el("h1", {}, "문제풀기"),
      el("div", { "class": "shortcuts" }, [
        el("a", { href: "#/wrong", "class": "button" }, "오답노트 " + saved("wrong").length + "문제"),
        el("a", { href: "#/bookmarks", "class": "button" }, "북마크 " + saved("bookmarks").length + "문제")
      ]),
      el("p", { "class": "note" }, "장을 고르면 안 푼 문제부터 나옵니다.")
    );
    App.config.subjects.forEach(function (subject) {
      var items = subject.chapters.map(function (chapter, index) {
        var name = (index + 1) + "장 " + chapter.title;
        var item = stats[chapter.id];
        if (!item) {
          return el("li", { "class": "station off" }, el("span", {}, [name, el("small", {}, "준비 중")]));
        }
        var summary = item.solved + " / " + item.total + "문제 풂" +
          (item.solved ? ", 정답률 " + App.progress.percent(item.correct, item.solved) + "%" : "");
        return el("li", { "class": "station" }, el("a", { href: "#/quiz/" + chapter.id }, [name, el("small", {}, summary)]));
      });
      root.append(el("section", { "class": "line subject-" + subject.id }, [
        el("h2", { "class": "plate" }, subject.name),
        el("ol", {}, items)
      ]));
    });
  }

  function renderChapter(root, params) {
    var found = findChapter(params[0]);
    if (!found || !questionsOf(found.chapter.id).length) return renderList(root);
    root.append(el("h1", { "class": "plate subject-" + found.subject.id }, [
      el("small", {}, found.subject.name + " " + found.number + "장"),
      found.chapter.title
    ]));
    return App.ui.solve.render(root, {
      key: found.chapter.id,
      subjectId: found.subject.id,
      questions: function () { return questionsOf(found.chapter.id); },
      back: { href: "#/quiz", label: "장 목록" }
    });
  }

  function renderWrongList(root) {
    // 목록에 다시 오면 다음 풀이는 지금의 오답으로 새로 만든다
    App.ui.solve.discard("wrong:");
    var total = saved("wrong").length;
    root.append(el("h1", {}, "오답노트"));
    if (!total) {
      root.append(
        el("p", {}, "다시 풀 오답이 없습니다. 문제를 풀다 틀리면 여기에 모입니다."),
        el("a", { href: "#/quiz", "class": "button primary" }, "문제 풀러 가기")
      );
      return;
    }
    root.append(el("p", { "class": "note" }, "다시 풀어 맞히면 목록에서 빠집니다."));
    var rows = App.config.subjects.map(function (subject) {
      var count = saved("wrong", subject.id).length;
      if (!count) return "";
      return el("li", { "class": "subject-" + subject.id }, el("a", { href: "#/wrong/" + subject.id }, [
        el("span", {}, subject.name),
        el("small", {}, "오답 " + count + "문제 다시 풀기")
      ]));
    });
    root.append(el("ul", { "class": "subjects" }, rows), el("a", { href: "#/quiz", "class": "button" }, "장 목록"));
  }

  function renderWrong(root, params) {
    var subject = App.config.subjects.find(function (s) { return s.id === params[0]; });
    var key = subject && "wrong:" + subject.id;
    // 다 맞혀 목록이 비어도 풀던 화면은 남긴다 (이론을 보고 돌아올 때)
    if (!subject || (!App.ui.solve.has(key) && !saved("wrong", subject.id).length)) return renderWrongList(root);
    root.append(el("h1", { "class": "plate subject-" + subject.id }, [el("small", {}, "오답 다시 풀기"), subject.name]));
    return App.ui.solve.render(root, {
      key: key,
      subjectId: subject.id,
      questions: function () { return saved("wrong", subject.id); },
      back: { href: "#/wrong", label: "오답노트" }
    });
  }

  function renderBookmarks(root, params) {
    var count = saved("bookmarks").length;
    if (params[0] === "solve" && (App.ui.solve.has("bookmarks:") || count)) {
      root.append(el("h1", {}, "북마크 풀기"));
      return App.ui.solve.render(root, {
        key: "bookmarks:",
        subjectId: "",
        questions: function () { return saved("bookmarks"); },
        back: { href: "#/bookmarks", label: "북마크" }
      });
    }
    App.ui.solve.discard("bookmarks:");
    root.append(el("h1", {}, "북마크"));
    if (!count) {
      root.append(
        el("p", {}, "저장한 문제가 없습니다. 문제 화면의 ☆ 북마크를 누르면 여기에 모입니다."),
        el("a", { href: "#/quiz", "class": "button primary" }, "문제 풀러 가기")
      );
      return;
    }
    root.append(
      el("p", {}, "저장한 문제 " + count + "개"),
      el("div", { "class": "shortcuts" }, [
        el("a", { href: "#/bookmarks/solve", "class": "button primary" }, "북마크 풀기"),
        el("a", { href: "#/quiz", "class": "button" }, "장 목록")
      ])
    );
  }

  App.ui.quiz = { questionsOf: questionsOf, findChapter: findChapter, render: renderChapter };
  App.ui.wrong = { render: renderWrong };
  App.ui.bookmarks = { render: renderBookmarks };
})();
