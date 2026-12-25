// 시험 기준 숫자는 이 파일에만 둔다 (PRD 2절)
(function () {
  window.App = window.App || {};

  window.App.config = {
    subjects: [
      { id: "law", name: "교통·여객자동차 운수사업 법규", examCount: 20 },
      { id: "safety", name: "안전운행", examCount: 20 },
      { id: "service", name: "운송서비스", examCount: 20 },
      { id: "geo", name: "지리(경남)", examCount: 10 }
    ],
    examMinutes: 70,
    passScore: 42
  };
})();
