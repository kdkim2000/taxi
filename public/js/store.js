// localStorage는 이 파일에서만 접근한다
(function () {
  var App = (window.App = window.App || {});
  var KEY = "gntaxi.v1";
  var persistent = true;

  function empty() {
    return { theme: null, fontScale: 1, lastChapter: null, solved: {}, wrong: [], bookmarks: [], exams: [] };
  }

  function read() {
    var data = empty();
    try {
      var saved = JSON.parse(window.localStorage.getItem(KEY) || "{}");
      Object.keys(data).forEach(function (key) {
        var value = saved[key];
        if (value === undefined || value === null) return;
        // 모양이 다른 값(깨진 기록)은 버린다
        if (data[key] !== null && (typeof value !== typeof data[key] || Array.isArray(value) !== Array.isArray(data[key]))) return;
        data[key] = value;
      });
    } catch (error) {
      persistent = false;
    }
    return data;
  }

  var state = read();

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      persistent = false;
    }
  }

  function set(key, value) {
    state[key] = value;
    save();
  }

  App.store = {
    load: function () { return state; },
    isPersistent: function () { return persistent; },
    setTheme: function (theme) { set("theme", theme); },
    setFontScale: function (step) { set("fontScale", step); },
    setLastChapter: function (id) { set("lastChapter", id); },
    // 마지막 결과를 남기고, 틀리면 오답에 넣고 맞히면 뺀다
    recordAnswer: function (id, correct) {
      state.solved[id] = correct;
      var others = state.wrong.filter(function (x) { return x !== id; });
      set("wrong", correct ? others : others.concat(id));
    },
    // 풀지 않고 틀린 것으로 처리한 문제. 오답노트에만 넣고 진도에는 세지 않는다
    addWrong: function (id) {
      if (state.wrong.indexOf(id) < 0) set("wrong", state.wrong.concat(id));
    },
    // 최근 10개만 남긴다 (뒤가 최신)
    addExam: function (result) {
      set("exams", state.exams.concat(result).slice(-10));
    },
    // 화면 설정은 남기고 학습 기록만 지운다
    reset: function () {
      var fresh = empty();
      fresh.theme = state.theme;
      fresh.fontScale = state.fontScale;
      state = fresh;
      save();
    },
    toggleBookmark: function (id) {
      var others = state.bookmarks.filter(function (x) { return x !== id; });
      set("bookmarks", others.length === state.bookmarks.length ? others.concat(id) : others);
    }
  };
})();
