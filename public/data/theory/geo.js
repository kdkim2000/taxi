// 지리(경남) 이론. 2026-12-25에 자료와 대조
window.THEORY = window.THEORY || [];
(function () {
  window.THEORY.push({
    chapter: "geo-1",
    sections: [
      {
        id: "geo-1-offices",
        title: "주요 관공서",
        blocks: [
          { type: "p", text: "도 단위 기관은 대부분 창원시에 있습니다. 창원은 구까지 외우세요." },
          { type: "table", head: ["기관", "위치"], rows: [
            ["경남도청", "창원시 의창구"],
            ["경상남도경찰청", "창원시 의창구"],
            ["경상남도교육청", "창원시 성산구"],
            ["창원지방법원", "창원시 성산구"],
            ["경남도청 서부청사", "진주시"]
          ] },
          { type: "tip", text: "도청과 경찰청은 의창구, 교육청과 법원은 성산구입니다. 창원지방법원의 지원은 마산·진주·통영·밀양·거창에 있습니다." }
        ],
        source: [
          "https://www.gyeongnam.go.kr/index.gyeong",
          "https://www.gnpolice.go.kr/gnpolice/page.do?MENU_ID=IT0402",
          "https://www.gne.go.kr/www/office/direction/map.jsp",
          "https://www.scourt.go.kr/region/location/RegionLocationListAction.work?pageIndex=10",
          "https://www.scourt.go.kr/region/location/RegionLocationListAction.work?pageIndex=11"
        ]
      },
      {
        id: "geo-1-transport",
        title: "철도역과 공항",
        blocks: [
          { type: "table", head: ["역·공항", "시·군"], rows: [
            ["창원중앙역, 창원역, 마산역", "창원시"],
            ["진주역", "진주시"],
            ["밀양역", "밀양시"],
            ["진영역", "김해시"],
            ["물금역", "양산시"],
            ["사천공항", "사천시"],
            ["김해국제공항", "부산 강서구"]
          ] },
          { type: "tip", text: "김해국제공항은 이름과 달리 김해시가 아니라 부산광역시 강서구에 있습니다." }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/창원중앙역",
          "https://ko.wikipedia.org/wiki/창원역",
          "https://ko.wikipedia.org/wiki/마산역",
          "https://ko.wikipedia.org/wiki/진주역",
          "https://ko.wikipedia.org/wiki/밀양역",
          "https://ko.wikipedia.org/wiki/진영역",
          "https://ko.wikipedia.org/wiki/물금역",
          "https://www.molit.go.kr/broa/USR/WPGE0201/m_22631/DTL.jsp",
          "https://www.airport.co.kr/gimhae/cms/frCon/index.do?MENU_ID=210"
        ]
      },
      {
        id: "geo-1-highway",
        title: "고속도로",
        blocks: [
          { type: "p", text: "시·군별 공식 목록을 찾지 못해 백과사전과 보도를 기준으로 정리했습니다. 지도에서 한 번 더 확인하세요." },
          { type: "table", head: ["노선", "지나는 시·군"], rows: [
            ["남해선", "하동, 사천, 진주, 함안, 창원, 김해"],
            ["통영대전선", "통영, 고성, 사천, 진주, 산청, 함양"],
            ["중부내륙선", "창원, 함안, 창녕"],
            ["광주대구선", "함양, 거창, 합천"],
            ["함양울산선", "함양, 거창, 합천, 의령, 창녕, 밀양, 양산"],
            ["경부선", "양산"],
            ["대구부산선(중앙선)", "밀양, 김해"]
          ] },
          { type: "tip", text: "함양울산선은 2026년 12월에 구간이 새로 열렸고 합천의 일부 구간은 아직 개통 전입니다." }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/남해고속도로",
          "https://ko.wikipedia.org/wiki/통영대전고속도로",
          "https://ko.wikipedia.org/wiki/중부내륙고속도로",
          "https://ko.wikipedia.org/wiki/광주대구고속도로",
          "https://ko.wikipedia.org/wiki/함양울산고속도로",
          "https://ko.wikipedia.org/wiki/경부고속도로",
          "https://ko.wikipedia.org/wiki/중앙고속도로",
          "https://daily.hankooki.com/news/articleView.html?idxno=1430945",
          "https://www.etoday.co.kr/news/view/2654447"
        ]
      }
    ]
  });

  window.THEORY.push({
    chapter: "geo-2",
    sections: [
      {
        id: "geo-2-temple",
        title: "사찰",
        blocks: [
          { type: "table", head: ["사찰", "시·군", "함께 외울 것"], rows: [
            ["통도사", "양산시", "대웅전 및 금강계단(국보)"],
            ["해인사", "합천군", "장경판전(국보), 팔만대장경"],
            ["쌍계사", "하동군", "진감선사탑비(국보)"],
            ["표충사", "밀양시", ""],
            ["보리암", "남해군", "금산"],
            ["내원사", "양산시", "천성산"]
          ] }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/통도사",
          "https://ko.wikipedia.org/wiki/합천_해인사_장경판전",
          "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1113800470000&pageNo=1_1_2_0",
          "https://ko.wikipedia.org/wiki/표충사_(밀양시)",
          "https://ko.wikipedia.org/wiki/보리암_(남해군)",
          "https://ko.wikipedia.org/wiki/내원사_(양산시)"
        ]
      },
      {
        id: "geo-2-history",
        title: "성, 누각, 유적",
        blocks: [
          { type: "table", head: ["문화유적", "시·군"], rows: [
            ["진주성, 촉석루", "진주시"],
            ["영남루(국보)", "밀양시"],
            ["세병관(국보, 삼도수군통제영)", "통영시"],
            ["한산도 제승당(이충무공 유적)", "통영시"],
            ["수로왕릉", "김해시"],
            ["진흥왕 척경비(국보)", "창녕군"],
            ["충익사(곽재우 장군)", "의령군"],
            ["국립3·15민주묘지", "창원시"]
          ] },
          { type: "tip", text: "촉석루는 진주, 영남루는 밀양입니다. 둘 다 강가의 누각이라 바꿔 내기 좋습니다." }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/촉석루",
          "https://eum.go.kr/web/gs/gv/gvGosiDet.jsp?pageNo=51&seq=646149",
          "https://ko.wikipedia.org/wiki/밀양_영남루",
          "https://ko.wikipedia.org/wiki/통영_세병관",
          "https://ko.wikipedia.org/wiki/제승당",
          "https://ko.wikipedia.org/wiki/김해_수로왕릉",
          "https://www.khs.go.kr/gosi/selectGosiView.do?id=966",
          "https://ko.wikipedia.org/wiki/충익사",
          "https://315.mpva.go.kr/315/index.do"
        ]
      },
      {
        id: "geo-2-tombs",
        title: "고분군",
        blocks: [
          { type: "p", text: "아래 네 곳은 세계유산 가야고분군에 속합니다. 고분군 이름과 시·군을 짝지어 외우세요." },
          { type: "table", head: ["고분군", "시·군"], rows: [
            ["말이산고분군", "함안군"],
            ["교동과 송현동 고분군", "창녕군"],
            ["옥전고분군", "합천군"],
            ["송학동고분군", "고성군"]
          ] }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/가야고분군",
          "https://digital.khs.go.kr/heri/heriDetail.do?ctptUid=13898859678945301121&ctptNo=1333805140000",
          "https://www.gnu.ac.kr/museum/cm/cntnts/cntntsView.do?mi=8248&cntntsId=4342"
        ]
      }
    ]
  });

  window.THEORY.push({
    chapter: "geo-3",
    sections: [
      {
        id: "geo-3-nature",
        title: "자연 명소",
        blocks: [
          { type: "table", head: ["명소", "시·군"], rows: [
            ["주남저수지, 진해 여좌천", "창원시"],
            ["우포늪, 화왕산", "창녕군"],
            ["얼음골", "밀양시"],
            ["상족암", "고성군"],
            ["상림", "함양군"],
            ["수승대", "거창군"],
            ["합천호", "합천군"],
            ["지리산", "산청, 함양, 하동"]
          ] },
          { type: "tip", text: "지리산은 한 곳이 아니라 산청·함양·하동에 걸쳐 있습니다(전라도 지역에도 걸칩니다)." }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/주남저수지",
          "https://www.khan.co.kr/article/202604031036001/",
          "https://ko.wikipedia.org/wiki/우포늪",
          "https://ko.wikipedia.org/wiki/화왕산",
          "https://encykorea.aks.ac.kr/Article/E0020404",
          "https://www.goseong.go.kr/tour/index.goseong?menuCd=DOM_000000201011001000",
          "https://encykorea.aks.ac.kr/Article/E0062194",
          "https://encykorea.aks.ac.kr/Article/E0069829",
          "https://ko.wikipedia.org/wiki/합천호",
          "https://encykorea.aks.ac.kr/Article/E0054158"
        ]
      },
      {
        id: "geo-3-sights",
        title: "관광지와 다리",
        blocks: [
          { type: "table", head: ["관광지", "시·군"], rows: [
            ["동피랑, 미륵산 케이블카", "통영시"],
            ["외도, 바람의 언덕, 포로수용소유적공원", "거제시"],
            ["국립김해박물관, 봉하마을", "김해시"],
            ["국립진주박물관", "진주시"],
            ["부곡온천", "창녕군"],
            ["당항포", "고성군"],
            ["독일마을", "남해군"],
            ["화개장터, 최참판댁", "하동군"],
            ["동의보감촌", "산청군"]
          ] },
          { type: "table", head: ["다리", "잇는 곳"], rows: [
            ["거가대교", "거제와 부산"],
            ["남해대교", "남해와 하동"],
            ["창선·삼천포대교", "남해와 사천"]
          ] }
        ],
        source: [
          "https://ko.wikipedia.org/wiki/동피랑_마을",
          "https://ko.wikipedia.org/wiki/통영_케이블카",
          "https://ko.wikipedia.org/wiki/외도_보타니아",
          "https://ko.wikipedia.org/wiki/거제도_포로수용소",
          "https://ko.wikipedia.org/wiki/국립김해박물관",
          "https://ko.wikipedia.org/wiki/봉하마을",
          "https://ko.wikipedia.org/wiki/국립진주박물관",
          "https://ko.wikipedia.org/wiki/부곡온천",
          "https://www.gngsctf.or.kr/danghangpo?link=success&cpath=%2Ftour",
          "https://ko.wikipedia.org/wiki/남해_독일마을",
          "https://ko.wikipedia.org/wiki/화개면",
          "https://ko.wikipedia.org/wiki/최참판댁",
          "https://sancheong.go.kr/tour/selectTourView.do?ctgryNo=&key=2451&tourNo=166",
          "https://ko.wikipedia.org/wiki/거가대교",
          "https://ko.wikipedia.org/wiki/남해대교",
          "https://www.namhae.go.kr/tour/00007/00951.web?amode=view&idx=12&category=T0103",
          "https://www.khan.co.kr/article/200305131604421"
        ]
      },
      {
        id: "geo-3-hotels",
        title: "호텔",
        blocks: [
          { type: "p", text: "위치를 확인한 곳만 적었습니다. 시험의 출제 목록이 아니므로 사는 지역의 큰 호텔은 따로 익혀 두세요." },
          { type: "table", head: ["호텔·리조트", "시·군"], rows: [
            ["그랜드 머큐어 앰배서더 창원", "창원시"],
            ["호텔동방", "진주시"],
            ["아난티 남해", "남해군"],
            ["쏠비치 남해", "남해군"]
          ] }
        ],
        source: [
          "https://all.accor.com/hotel/7163/index.ko.shtml",
          "https://www.jinju.go.kr/here/03672.web?amode=view&idx=40",
          "https://access.visitkorea.or.kr/acm/detail.do?cotId=c0ed875a-2f04-4219-a089-6be96783c52a",
          "https://www.sonohotelsresorts.com/solbeach_nh/location"
        ]
      }
    ]
  });
})();
