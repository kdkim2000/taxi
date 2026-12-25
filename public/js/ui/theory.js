// 이론 목록(과목 노선도)과 본문
(function () {
  var App = window.App;
  var el = App.ui.el;

  function theoryOf(chapterId) {
    return (window.THEORY || []).find(function (t) { return t.chapter === chapterId; });
  }

  // 이론이 있는 장만 순서대로
  function availableChapters() {
    var list = [];
    App.config.subjects.forEach(function (subject) {
      subject.chapters.forEach(function (chapter, index) {
        if (theoryOf(chapter.id)) list.push({ subject: subject, chapter: chapter, number: index + 1 });
      });
    });
    return list;
  }

  function routeMap() {
    return App.config.subjects.map(function (subject) {
      var stations = subject.chapters.map(function (chapter, index) {
        var name = (index + 1) + "장 " + chapter.title;
        if (!theoryOf(chapter.id)) {
          return el("li", { "class": "station off" }, el("span", {}, [name, el("small", {}, "준비 중")]));
        }
        return el("li", { "class": "station" }, el("a", { href: "#/theory/" + chapter.id }, name));
      });
      var extra = subject.id === "geo" ? el("a", { href: "#/geo", "class": "button" }, "암기표로 가리고 외우기") : "";
      return el("section", { "class": "line subject-" + subject.id }, [
        el("h2", { "class": "plate" }, subject.name),
        el("ol", {}, stations),
        extra
      ]);
    });
  }

  function isWiki(source) { return source.indexOf("wikipedia.org/") >= 0; }

  function sourceNode(source) {
    if (!/^https?:\/\//.test(source)) return el("li", {}, "학습용 정리 자료");
    var label = isWiki(source)
      ? "위키백과: " + decodeURIComponent(source.split("/wiki/")[1]).replace(/_/g, " ")
      : source.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
    return el("li", {}, el("a", { href: source, target: "_blank", rel: "noopener" }, label));
  }

  function block(item) {
    if (item.type === "p") return el("p", {}, item.text);
    if (item.type === "tip") return el("p", { "class": "tip" }, [el("strong", {}, "헷갈리는 점 "), item.text]);
    if (item.type === "list") {
      return el("ul", {}, item.items.map(function (text) { return el("li", {}, text); }));
    }
    return el("table", {}, [
      el("thead", {}, el("tr", {}, item.head.map(function (text) { return el("th", { scope: "col" }, text); }))),
      el("tbody", {}, item.rows.map(function (row) {
        return el("tr", {}, row.map(function (text) { return el("td", {}, text); }));
      }))
    ]);
  }

  function renderList(root) {
    root.append(el("h1", {}, "이론"), el("p", { "class": "note" }, "장 이름을 누르면 본문이 열립니다."));
    root.append.apply(root, routeMap());
  }

  function renderChapter(root, chapterId, sectionId) {
    var all = availableChapters();
    var index = all.findIndex(function (item) { return item.chapter.id === chapterId; });
    if (index < 0) return renderList(root);

    var current = all[index];
    var theory = theoryOf(chapterId);
    App.store.setLastChapter(chapterId);

    var toc = el("details", { "class": "toc" }, [
      el("summary", {}, "목차"),
      el("ul", {}, theory.sections.map(function (section) {
        return el("li", {}, el("a", { href: "#/theory/" + chapterId + "/" + section.id }, section.title));
      }))
    ]);
    if (window.matchMedia("(min-width: 768px)").matches) toc.setAttribute("open", "");

    var sections = theory.sections.map(function (section) {
      return el("section", { id: section.id, "class": "lesson" }, [
        el("h2", {}, section.title),
        section.unverified ? el("p", { "class": "note" }, "※ 공식 확인 안 됨: 법령·공공기관 자료로 확인하지 못한 내용입니다.") : ""
      ].concat(section.blocks.map(block), [
        section.source.some(isWiki) ? el("p", { "class": "note" }, "일부 내용은 위키백과를 기준으로 정리했습니다.") : "",
        el("details", { "class": "sources" }, [el("summary", {}, "출처"), el("ul", {}, section.source.map(sourceNode))])
      ]));
    });

    var previous = all[index - 1];
    var next = all[index + 1];
    var pager = el("nav", { "class": "pager", "aria-label": "장 이동" }, [
      App.ui.quiz.questionsOf(chapterId).length ? el("a", { href: "#/quiz/" + chapterId, "class": "button primary" }, "이 장 문제 풀기") : "",
      previous ? el("a", { href: "#/theory/" + previous.chapter.id, "class": "button" }, "이전 장: " + previous.chapter.title) : "",
      next ? el("a", { href: "#/theory/" + next.chapter.id, "class": "button" }, "다음 장: " + next.chapter.title) : "",
      el("a", { href: "#/theory", "class": "button" }, "이론 목록")
    ]);

    root.append(
      el("div", { "class": "reader subject-" + current.subject.id }, [
        toc,
        el("article", {}, [
          el("h1", { "class": "plate big" }, [el("small", {}, current.subject.name + " " + current.number + "장"), current.chapter.title])
        ].concat(sections, [pager]))
      ])
    );

    var target = sectionId && document.getElementById(sectionId);
    if (target) target.scrollIntoView();
  }

  App.ui.theory = {
    availableChapters: availableChapters,
    render: function (root, params) {
      if (params[0]) renderChapter(root, params[0], params[1]);
      else renderList(root);
    }
  };
})();
