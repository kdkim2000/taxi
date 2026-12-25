// 문제풀기: 장 목록, 고른 장은 solve.js에 넘긴다
(function () {
  var App = window.App;
  var el = App.ui.el;

  function questionsOf(chapterId) {
    return (window.QUESTIONS || []).filter(function (q) { return q.chapter === chapterId; });
  }

  function renderList(root) {
    var solved = App.store.load().solved;
    root.append(el("h1", {}, "문제풀기"), el("p", { "class": "note" }, "장을 고르면 안 푼 문제부터 나옵니다."));
    App.config.subjects.forEach(function (subject) {
      var items = subject.chapters.map(function (chapter, index) {
        var name = (index + 1) + "장 " + chapter.title;
        var list = questionsOf(chapter.id);
        if (!list.length) {
          return el("li", { "class": "station off" }, el("span", {}, [name, el("small", {}, "준비 중")]));
        }
        var done = list.filter(function (q) { return Object.prototype.hasOwnProperty.call(solved, q.id); }).length;
        return el("li", { "class": "station" }, el("a", { href: "#/quiz/" + chapter.id }, [name, el("small", {}, done + " / " + list.length + "문제 풂")]));
      });
      root.append(el("section", { "class": "line subject-" + subject.id }, [
        el("h2", { "class": "plate" }, subject.name),
        el("ol", {}, items)
      ]));
    });
  }

  App.ui.quiz = {
    questionsOf: questionsOf,
    render: function (root, params) {
      var found = null;
      App.config.subjects.forEach(function (subject) {
        subject.chapters.forEach(function (chapter, index) {
          if (chapter.id === params[0]) found = { subject: subject, chapter: chapter, number: index + 1 };
        });
      });
      var questions = found ? questionsOf(found.chapter.id) : [];
      if (!questions.length) return renderList(root);

      root.append(el("h1", { "class": "plate subject-" + found.subject.id }, [
        el("small", {}, found.subject.name + " " + found.number + "장"),
        found.chapter.title
      ]));
      return App.ui.solve.render(root, {
        key: found.chapter.id,
        subjectId: found.subject.id,
        questions: questions
      });
    }
  };
})();
