// 지리(경남) 문제. 정답 근거는 data/theory/geo.js 의 해당 절
window.QUESTIONS = window.QUESTIONS || [];
(function () {
  // [번호, 절 id, 문제, 정답, 오답 3개, 해설, 출처]
  var rows = [
    // geo-1 관공서와 교통
    [1, "geo-1-offices", "경남도청이 있는 곳은?", "창원시 의창구", ["창원시 성산구", "진주시", "김해시"], "경남도청은 창원시 의창구에 있습니다.", "https://www.gyeongnam.go.kr/"],
    [2, "geo-1-offices", "다음 중 창원시 성산구에 있는 기관은?", "경상남도교육청", ["경남도청", "경상남도경찰청", "경남도청 서부청사"], "교육청과 창원지방법원은 성산구, 도청과 경찰청은 의창구입니다.", "https://www.gne.go.kr/www/office/direction/map.jsp"],
    [3, "geo-1-offices", "경남도청 서부청사가 있는 시는?", "진주시", ["사천시", "거제시", "밀양시"], "서부청사는 진주시에 있습니다.", "https://www.gyeongnam.go.kr/index.gyeong"],
    [4, "geo-1-offices", "다음 중 창원지방법원의 지원이 있는 곳은?", "거창", ["함안", "창녕", "남해"], "지원은 마산·진주·통영·밀양·거창에 있습니다.", "https://www.scourt.go.kr/region/location/RegionLocationListAction.work?pageIndex=11"],
    [5, "geo-1-transport", "김해국제공항의 행정구역은?", "부산광역시 강서구", ["경남 김해시", "경남 양산시", "경남 창원시"], "이름과 달리 부산광역시 강서구에 있습니다.", "https://www.airport.co.kr/gimhae/cms/frCon/index.do?MENU_ID=210"],
    [6, "geo-1-transport", "다음 중 창원시에 있는 역이 아닌 것은?", "진영역", ["창원중앙역", "창원역", "마산역"], "진영역은 김해시에 있습니다.", "https://ko.wikipedia.org/wiki/진영역"],
    [7, "geo-1-transport", "물금역이 있는 시는?", "양산시", ["밀양시", "김해시", "창원시"], "물금역은 양산시에 있습니다.", "https://ko.wikipedia.org/wiki/물금역"],
    [8, "geo-1-transport", "사천공항이 있는 곳은?", "사천시", ["진주시", "통영시", "남해군"], "사천공항은 사천시에 있습니다.", "https://www.molit.go.kr/broa/USR/WPGE0201/m_22631/DTL.jsp"],
    [9, "geo-1-highway", "다음 중 통영대전고속도로가 지나는 곳은?", "산청", ["밀양", "하동", "창녕"], "통영대전선은 통영, 고성, 사천, 진주, 산청, 함양을 지납니다.", "https://ko.wikipedia.org/wiki/통영대전고속도로"],
    [10, "geo-1-highway", "하동에서 진주를 거쳐 창원 방향으로 이어지는 고속도로는?", "남해고속도로", ["경부고속도로", "광주대구고속도로", "통영대전고속도로"], "남해선은 하동, 사천, 진주, 함안, 창원, 김해를 지납니다.", "https://ko.wikipedia.org/wiki/남해고속도로"],

    // geo-2 문화유적
    [11, "geo-2-temple", "통도사가 있는 시·군은?", "양산시", ["밀양시", "합천군", "하동군"], "통도사는 양산시에 있습니다.", "https://ko.wikipedia.org/wiki/통도사"],
    [12, "geo-2-temple", "팔만대장경을 보관한 장경판전이 있는 사찰은?", "해인사", ["통도사", "쌍계사", "표충사"], "합천 해인사의 장경판전(국보)에 팔만대장경이 있습니다.", "https://ko.wikipedia.org/wiki/합천_해인사_장경판전"],
    [13, "geo-2-temple", "쌍계사가 있는 시·군은?", "하동군", ["산청군", "남해군", "함양군"], "쌍계사는 하동군에 있습니다.", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1113800470000&pageNo=1_1_2_0"],
    [14, "geo-2-temple", "표충사가 있는 시·군은?", "밀양시", ["양산시", "거창군", "의령군"], "표충사는 밀양시에 있습니다.", "https://ko.wikipedia.org/wiki/표충사_(밀양시)"],
    [15, "geo-2-history", "영남루가 있는 시·군은?", "밀양시", ["진주시", "함양군", "거창군"], "영남루는 밀양, 촉석루는 진주입니다.", "https://ko.wikipedia.org/wiki/밀양_영남루"],
    [16, "geo-2-history", "삼도수군통제영의 객사인 세병관이 있는 곳은?", "통영시", ["거제시", "남해군", "고성군"], "세병관(국보)은 통영시에 있습니다.", "https://ko.wikipedia.org/wiki/통영_세병관"],
    [17, "geo-2-history", "수로왕릉이 있는 시는?", "김해시", ["창원시", "양산시", "진주시"], "수로왕릉은 김해시에 있습니다.", "https://ko.wikipedia.org/wiki/김해_수로왕릉"],
    [18, "geo-2-history", "곽재우 장군을 기리는 충익사가 있는 곳은?", "의령군", ["함안군", "창녕군", "합천군"], "충익사는 의령군에 있습니다.", "https://ko.wikipedia.org/wiki/충익사"],
    [19, "geo-2-tombs", "말이산고분군이 있는 곳은?", "함안군", ["창녕군", "합천군", "고성군"], "말이산고분군은 함안, 교동·송현동은 창녕, 옥전은 합천, 송학동은 고성입니다.", "https://ko.wikipedia.org/wiki/가야고분군"],
    [20, "geo-2-tombs", "교동과 송현동 고분군이 있는 곳은?", "창녕군", ["의령군", "함안군", "거창군"], "교동과 송현동 고분군은 창녕군에 있습니다.", "https://digital.khs.go.kr/heri/heriDetail.do?ctptUid=13898859678945301121&ctptNo=1333805140000"],

    // geo-3 관광지와 호텔
    [21, "geo-3-nature", "우포늪이 있는 곳은?", "창녕군", ["함안군", "의령군", "밀양시"], "우포늪은 창녕군에 있습니다.", "https://ko.wikipedia.org/wiki/우포늪"],
    [22, "geo-3-nature", "주남저수지가 있는 시는?", "창원시", ["김해시", "밀양시", "진주시"], "주남저수지는 창원시에 있습니다.", "https://ko.wikipedia.org/wiki/주남저수지"],
    [23, "geo-3-nature", "상림이 있는 곳은?", "함양군", ["거창군", "산청군", "하동군"], "상림은 함양군에 있습니다.", "https://encykorea.aks.ac.kr/Article/E0062194"],
    [24, "geo-3-nature", "다음 중 지리산이 걸쳐 있지 않은 곳은?", "거창", ["산청", "함양", "하동"], "경남에서 지리산은 산청, 함양, 하동에 걸쳐 있습니다.", "https://encykorea.aks.ac.kr/Article/E0054158"],
    [25, "geo-3-sights", "동피랑 마을이 있는 시는?", "통영시", ["거제시", "사천시", "창원시"], "동피랑은 통영시에 있습니다.", "https://ko.wikipedia.org/wiki/동피랑_마을"],
    [26, "geo-3-sights", "거가대교는 어느 곳을 잇는가?", "거제와 부산", ["남해와 하동", "남해와 사천", "통영과 고성"], "거가대교는 거제와 부산을 잇습니다.", "https://ko.wikipedia.org/wiki/거가대교"],
    [27, "geo-3-sights", "창선·삼천포대교가 잇는 곳은?", "남해와 사천", ["남해와 하동", "거제와 통영", "사천과 고성"], "창선·삼천포대교는 남해(창선)와 사천(삼천포)을 잇습니다.", "https://www.khan.co.kr/article/200305131604421"],
    [28, "geo-3-sights", "독일마을이 있는 곳은?", "남해군", ["거제시", "하동군", "고성군"], "독일마을은 남해군에 있습니다.", "https://ko.wikipedia.org/wiki/남해_독일마을"],
    [29, "geo-3-sights", "동의보감촌이 있는 곳은?", "산청군", ["함양군", "합천군", "거창군"], "동의보감촌은 산청군에 있습니다.", "https://sancheong.go.kr/tour/selectTourView.do?ctgryNo=&key=2451&tourNo=166"],
    [30, "geo-3-hotels", "아난티 남해 리조트가 있는 곳은?", "남해군", ["통영시", "거제시", "사천시"], "아난티 남해는 남해군에 있습니다.", "https://access.visitkorea.or.kr/acm/detail.do?cotId=c0ed875a-2f04-4219-a089-6be96783c52a"]
  ];

  rows.forEach(function (row) {
    var section = row[1];
    window.QUESTIONS.push({
      id: "geo-" + ("00" + row[0]).slice(-3),
      subject: "geo",
      chapter: section.split("-").slice(0, 2).join("-"),
      section: section,
      question: row[2],
      choices: [row[3]].concat(row[4]),
      answer: 0, // 화면에 낼 때 섞는다
      explanation: row[5],
      source: row[6]
    });
  });
})();
