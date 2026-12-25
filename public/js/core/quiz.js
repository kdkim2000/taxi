// 문제 섞기와 순서, 모의고사 출제와 채점. document와 localStorage를 쓰지 않는다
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

  // 과목 순서대로, 과목마다 examCount개를 무작위로 뽑는다.
  // 한 과목이라도 모자라면 문제를 내지 않고 모자란 과목과 수를 돌려준다
  function buildExam(questions, subjects, random) {
    var picked = [];
    var shortage = [];
    subjects.forEach(function (subject) {
      var pool = questions.filter(function (q) { return q.subject === subject.id; });
      if (pool.length < subject.examCount) {
        shortage.push({ id: subject.id, name: subject.name, lack: subject.examCount - pool.length });
      }
      picked = picked.concat(shuffle(pool, random).slice(0, subject.examCount));
    });
    return { questions: shortage.length ? [] : picked, shortage: shortage };
  }

  // answers는 { 문제 ID: 고른 보기 위치 }. 안 푼 문제는 오답이다
  function grade(examQuestions, answers, passScore) {
    var total = 0;
    var bySubject = {};
    var wrong = [];
    examQuestions.forEach(function (q) {
      if (!Object.prototype.hasOwnProperty.call(bySubject, q.subject)) bySubject[q.subject] = 0;
      if (answers[q.id] === q.answer) {
        total += 1;
        bySubject[q.subject] += 1;
      } else {
        wrong.push(q.id);
      }
    });
    return { total: total, bySubject: bySubject, passed: total >= passScore, wrong: wrong };
  }

  App.quiz = { shuffle: shuffle, shuffleChoices: shuffleChoices, studyOrder: studyOrder, buildExam: buildExam, grade: grade };
})();
