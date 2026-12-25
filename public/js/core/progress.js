// 장별 진도와 취약 장. document와 localStorage를 쓰지 않는다
(function () {
  var App = (window.App = window.App || {});

  // { 장 ID: { total, solved, correct } }. 지금 있는 문제만 센다
  function chapterStats(questions, solved) {
    var stats = {};
    questions.forEach(function (q) {
      var item = stats[q.chapter] || (stats[q.chapter] = { total: 0, solved: 0, correct: 0 });
      item.total += 1;
      if (Object.prototype.hasOwnProperty.call(solved, q.id)) {
        item.solved += 1;
        if (solved[q.id]) item.correct += 1;
      }
    });
    return stats;
  }

  // minSolved개 이상 풀었고 다 맞히지는 못한 장을 정답률 낮은 순으로
  function weakChapters(stats, minSolved, count) {
    return Object.keys(stats)
      .filter(function (id) { return stats[id].solved >= minSolved && stats[id].correct < stats[id].solved; })
      .sort(function (a, b) {
        var left = stats[a];
        var right = stats[b];
        return left.correct / left.solved - right.correct / right.solved || right.solved - left.solved;
      })
      .slice(0, count);
  }

  function percent(correct, solved) {
    return solved ? Math.round((correct / solved) * 100) : 0;
  }

  App.progress = { chapterStats: chapterStats, weakChapters: weakChapters, percent: percent };
})();
