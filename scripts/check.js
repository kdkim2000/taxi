// 개발용 검사: node scripts/check.js
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert");

const root = path.join(__dirname, "..");
const pub = path.join(root, "public");
const read = (file) => fs.readFileSync(file, "utf8");

const window = {};
function load(relative) {
  new Function("window", read(path.join(pub, relative)))(window);
}

const failures = [];
function check(name, fn) {
  try {
    fn();
    console.log("통과  " + name);
  } catch (error) {
    failures.push(name);
    console.log("실패  " + name + "\n      " + error.message);
  }
}

load("js/config.js");
for (const file of fs.readdirSync(path.join(pub, "js/core"))) load("js/core/" + file);
// 문제 파일은 이론을 읽으므로 index.html처럼 이론을 먼저 부른다
load("data/geo.js");
for (const folder of ["data/theory", "data/questions"]) {
  for (const file of fs.readdirSync(path.join(pub, folder))) load(folder + "/" + file);
}

const config = window.App.config;
const questions = window.QUESTIONS || [];
const theory = window.THEORY || [];
const chapters = config.subjects.flatMap((s) => s.chapters.map((c) => c.id));
const sectionIds = new Set(theory.flatMap((t) => t.sections.map((s) => s.id)));

check("시험 기준: 70문항, 70분, 42문항 합격", () => {
  assert.strictEqual(config.subjects.reduce((sum, s) => sum + s.examCount, 0), 70);
  assert.strictEqual(config.examMinutes, 70);
  assert.strictEqual(config.passScore, 42);
});

check("지리 암기표: 18개 시·군, 빈 값과 중복 없음", () => {
  const { regions, highways } = window.GEO;
  assert.strictEqual(regions.length, 18);
  assert.strictEqual(new Set(regions.map((r) => r.name)).size, 18);
  for (const r of regions) assert.ok(r.name && r.places, "빈 값: " + r.name);
  for (const h of highways) assert.ok(h.name && h.areas, "빈 값: " + h.name);
});

check("장 목록: 15개, 과목 ID로 시작", () => {
  assert.strictEqual(new Set(chapters).size, 15);
  for (const s of config.subjects) for (const c of s.chapters) assert.match(c.id, new RegExp("^" + s.id + "-\\d$"));
});

check("이론: 장, 절 id, 블록, 표의 열 수, 출처", () => {
  const seen = new Set();
  for (const t of theory) {
    assert.ok(chapters.includes(t.chapter), t.chapter + ": 없는 장");
    assert.ok(t.sections.length, t.chapter + ": 절 없음");
    for (const s of t.sections) {
      assert.match(s.id, new RegExp("^" + t.chapter + "-[a-z0-9-]+$"), s.id + ": 절 id 형식");
      assert.ok(!seen.has(s.id), s.id + ": 절 id 중복");
      seen.add(s.id);
      assert.ok(s.title && s.blocks.length, s.id + ": 제목·본문");
      assert.ok(Array.isArray(s.source) && s.source.length, s.id + ": 출처");
      for (const b of s.blocks) {
        if (b.type === "p" || b.type === "tip") assert.ok(b.text, s.id + ": 빈 글");
        else if (b.type === "list") assert.ok(b.items.length && b.items.every(Boolean), s.id + ": 빈 목록");
        else if (b.type === "table") {
          assert.ok(b.rows.length, s.id + ": 빈 표");
          for (const row of b.rows) assert.strictEqual(row.length, b.head.length, s.id + ": 표의 열 수 " + row[0]);
        } else assert.fail(s.id + ": 모르는 블록 " + b.type);
      }
    }
  }
});

check("문제 데이터: id, 보기, 정답, 해설, 출처", () => {
  const ids = new Set();
  const subjects = config.subjects.map((s) => s.id);
  for (const q of questions) {
    assert.ok(subjects.includes(q.subject), q.id + ": 과목");
    assert.match(q.id, new RegExp("^" + q.subject + "-\\d{3}$"), q.id + ": id 형식");
    assert.ok(!ids.has(q.id), q.id + ": id 중복");
    ids.add(q.id);
    assert.strictEqual(q.choices.length, 4, q.id + ": 보기 4개");
    assert.strictEqual(new Set(q.choices).size, 4, q.id + ": 보기 중복");
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id + ": answer");
    assert.ok(q.question && q.explanation && q.source, q.id + ": 문제·해설·출처");
    assert.ok(q.chapter.startsWith(q.subject + "-") && chapters.includes(q.chapter), q.id + ": 장");
    assert.ok(sectionIds.has(q.section), q.id + ": 이론 절 없음");
    assert.ok(q.unverified === undefined || q.unverified === true, q.id + ": unverified");
    const section = window.THEORY.flatMap((t) => t.sections).find((s) => s.id === q.section);
    if (section.unverified) assert.ok(q.unverified, q.id + ": 확인 안 된 절의 문제는 unverified");
  }
});

check("섞기와 순서: 정답 유지, 안 푼 문제 먼저, 원본 유지", () => {
  const { shuffle, shuffleChoices, studyOrder } = window.App.quiz;
  const list = [1, 2, 3, 4, 5];
  assert.deepStrictEqual(shuffle(list).sort(), list);
  const q = { id: "a", choices: ["가", "나", "다", "라"], answer: 2 };
  for (let i = 0; i < 100; i++) {
    const mixed = shuffleChoices(q);
    assert.strictEqual(mixed.choices[mixed.answer], "다");
    assert.strictEqual(new Set(mixed.choices).size, 4);
  }
  assert.deepStrictEqual(q.choices, ["가", "나", "다", "라"]);
  const ordered = studyOrder([{ id: "a" }, { id: "b" }, { id: "c" }], { a: false });
  assert.strictEqual(ordered.length, 3);
  assert.strictEqual(ordered[2].id, "a");
});

// 실제 문제 수와 상관없이 가짜 문제로 검사한다
function fakeBank(extra) {
  return config.subjects.flatMap((s) => Array.from({ length: s.examCount + extra }, (_, i) =>
    ({ id: s.id + "-" + i, subject: s.id, answer: i % 4 })));
}

check("출제: 과목 순서와 문항 수, 중복 없음, 원본 유지", () => {
  const bank = fakeBank(5).reverse();
  const before = bank.map((q) => q.id).join();
  const { questions: exam, shortage } = window.App.quiz.buildExam(bank, config.subjects);
  assert.strictEqual(shortage.length, 0);
  assert.strictEqual(exam.length, 70);
  assert.strictEqual(new Set(exam.map((q) => q.id)).size, 70);
  const expected = config.subjects.flatMap((s) => Array(s.examCount).fill(s.id));
  assert.strictEqual(exam.map((q) => q.subject).join(), expected.join());
  assert.strictEqual(bank.map((q) => q.id).join(), before);
  assert.strictEqual(window.App.quiz.buildExam(fakeBank(0), config.subjects).questions.length, 70);
});

check("출제: 문제가 모자라면 과목과 부족한 수", () => {
  const bank = fakeBank(0).filter((q) => q.subject !== "law" && q.id !== "geo-0");
  const { questions: exam, shortage } = window.App.quiz.buildExam(bank, config.subjects);
  assert.strictEqual(exam.length, 0);
  assert.strictEqual(shortage.map((s) => s.id + ":" + s.lack).join(), "law:20,geo:1");
});

check("채점: 41문항 불합격, 42문항 합격, 안 푼 문제 오답", () => {
  const { grade } = window.App.quiz;
  const exam = fakeBank(0);
  for (const [right, passed] of [[41, false], [42, true]]) {
    // 앞의 right문항만 맞히고, 나머지는 절반은 틀리고 절반은 비워 둔다
    const answers = {};
    exam.forEach((q, i) => {
      if (i < right) answers[q.id] = q.answer;
      else if (i % 2) answers[q.id] = (q.answer + 1) % 4;
    });
    const score = grade(exam, answers, config.passScore);
    assert.strictEqual(score.total, right);
    assert.strictEqual(score.passed, passed);
    assert.strictEqual(score.wrong.join(), exam.slice(right).map((q) => q.id).join());
    assert.strictEqual(Object.values(score.bySubject).reduce((a, b) => a + b, 0), right);
  }
  const empty = grade(exam, {}, config.passScore);
  assert.strictEqual(empty.total, 0);
  assert.strictEqual(empty.wrong.length, 70);
  assert.strictEqual(empty.bySubject.geo, 0);
});

check("기록: 모의고사 결과는 최근 10개", () => {
  load("js/store.js"); // localStorage가 없으면 메모리에만 둔다
  for (let i = 0; i < 12; i++) window.App.store.addExam({ total: i });
  const { exams } = window.App.store.load();
  assert.strictEqual(exams.length, 10);
  assert.strictEqual(exams[0].total, 2);
  assert.strictEqual(exams[9].total, 11);
});

check("진도: 장별 집계, 취약 장", () => {
  const { chapterStats, weakChapters, percent } = window.App.progress;
  const list = [];
  for (const chapter of ["a", "b", "c", "d"]) for (let i = 0; i < 6; i++) list.push({ id: chapter + i, chapter });
  const solved = { gone: false };
  for (let i = 0; i < 5; i++) solved["a" + i] = i < 3; // 60%
  for (let i = 0; i < 5; i++) solved["b" + i] = i < 1; // 20%
  for (let i = 0; i < 4; i++) solved["c" + i] = false; // 4문제만 풂
  for (let i = 0; i < 6; i++) solved["d" + i] = true; // 모두 정답
  const stats = chapterStats(list, solved);
  assert.deepStrictEqual({ ...stats.a }, { total: 6, solved: 5, correct: 3 });
  assert.deepStrictEqual([...weakChapters(stats, 5, 3)], ["b", "a"]);
  assert.strictEqual(percent(0, 0), 0);
  assert.strictEqual(percent(2, 3), 67);
});

check("index.html이 부르는 파일이 모두 있음", () => {
  const html = read(path.join(pub, "index.html"));
  const refs = [...html.matchAll(/(?:src|href)="(?!data:|#|https?:)([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 0);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(pub, ref)), "없음: " + ref);
});

check("배포 파일: sw.js 캐시 목록과 public/의 파일이 같음", () => {
  const list = read(path.join(pub, "sw.js")).match(/var FILES = (\[[\s\S]*?\]);/);
  assert.ok(list, "FILES 목록 없음");
  const actual = fs.readdirSync(pub, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(pub, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
    .filter((file) => file !== "sw.js");
  assert.deepStrictEqual(JSON.parse(list[1]).sort(), ["./", ...actual].sort());
});

check("manifest: 아이콘 파일이 있음", () => {
  const manifest = JSON.parse(read(path.join(pub, "manifest.webmanifest")));
  assert.deepStrictEqual(manifest.icons.map((i) => i.sizes), ["192x192", "512x512"]);
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(pub, icon.src)), "없음: " + icon.src);
});

check("vercel.json: public 폴더만 배포", () => {
  assert.strictEqual(JSON.parse(read(path.join(root, "vercel.json"))).outputDirectory, "public");
});

console.log("\n문제 수 (목표)");
const targets = { law: 60, safety: 60, service: 60, geo: 30 };
for (const s of config.subjects) {
  console.log("  " + s.name + ": " + questions.filter((q) => q.subject === s.id).length + " (" + targets[s.id] + ")");
}

if (failures.length) {
  console.log("\n실패 " + failures.length + "건");
  process.exit(1);
}
console.log("\n모두 통과");
