// 문제 섞기와 순서. document와 localStorage를 쓰지 않는다
(function () {
  var App = (window.App = window.App || {});

  function shuffle(list, random) {
    var rand = random || Math.random;
    var result = list.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  // 보기 순서를 섞고, 섞인 뒤의 정답 위치를 함께 돌려준다
  function shuffleChoices(question, random) {
    var order = shuffle([0, 1, 2, 3], random);
    return {
      choices: order.map(function (i) { return question.choices[i]; }),
      answer: order.indexOf(question.answer)
    };
  }

  // 안 푼 문제를 앞에 두고, 각 묶음 안에서는 무작위
  function studyOrder(questions, solved, random) {
    var fresh = [];
    var done = [];
    questions.forEach(function (q) {
      (Object.prototype.hasOwnProperty.call(solved, q.id) ? done : fresh).push(q);
    });
    return shuffle(fresh, random).concat(shuffle(done, random));
  }

  App.quiz = { shuffle: shuffle, shuffleChoices: shuffleChoices, studyOrder: studyOrder };
})();
