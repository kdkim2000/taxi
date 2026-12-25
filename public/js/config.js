// 시험 기준 숫자와 장 목록은 이 파일에만 둔다 (PRD 2절)
(function () {
  window.App = window.App || {};

  window.App.config = {
    subjects: [
      { id: "law", short: "법규", name: "교통·여객자동차 운수사업 법규", examCount: 20,
        chapters: [
          { id: "law-1", title: "여객자동차 운수사업법" },
          { id: "law-2", title: "택시운송사업의 발전에 관한 법률" },
          { id: "law-3", title: "도로교통법" },
          { id: "law-4", title: "교통사고처리특례법" }
        ] },
      { id: "safety", short: "안전운행", name: "안전운행", examCount: 20,
        chapters: [
          { id: "safety-1", title: "안전운전과 방어운전" },
          { id: "safety-2", title: "자동차 구조와 점검" },
          { id: "safety-3", title: "LPG 자동차" },
          { id: "safety-4", title: "고장·사고 시 응급조치" },
          { id: "safety-5", title: "자동차보험" }
        ] },
      { id: "service", short: "운송서비스", name: "운송서비스", examCount: 20,
        chapters: [
          { id: "service-1", title: "서비스 자세와 승객 응대" },
          { id: "service-2", title: "운수종사자 준수사항과 직업윤리" },
          { id: "service-3", title: "응급처치" }
        ] },
      { id: "geo", short: "지리", name: "지리(경남)", examCount: 10,
        chapters: [
          { id: "geo-1", title: "관공서와 교통" },
          { id: "geo-2", title: "문화유적" },
          { id: "geo-3", title: "관광지와 호텔" }
        ] }
    ],
    examMinutes: 70,
    passScore: 42
  };
})();
