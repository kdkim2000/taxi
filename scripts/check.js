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
for (const file of fs.readdirSync(path.join(pub, "data"))) load("data/" + file);

const config = window.App.config;
const questions = window.QUESTIONS || [];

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
  }
});

check("index.html이 부르는 파일이 모두 있음", () => {
  const html = read(path.join(pub, "index.html"));
  const refs = [...html.matchAll(/(?:src|href)="(?!data:|#|https?:)([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 0);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(pub, ref)), "없음: " + ref);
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
