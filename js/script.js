/* ==========================================================
   もこぷー イベント特設サイト — script.js

   目次
   1. 共通ヘルパー
   2. キャラクター・見出し・赤帯の組み立て
   3. なでて遊ぶ（吹き出し・粒子・メーター）
   4. スクロール演出（プログレスバー・パララックス・ふわっと表示）
   5. ヒーローのマウス連動（傾き）
   6. 申し込みフォーム（日時・人数・確認・完了）
   ========================================================== */


/* ==========================================================
   1. 共通ヘルパー
   ========================================================== */

// 要素を1つ取得 / 複数取得（配列で返す）
const $  = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];


/* ==========================================================
   2. キャラクター・見出し・赤帯の組み立て
   ========================================================== */

// キャラクター画像のパス
const IMAGES = {
  blue:  "images/mocopu-blue.webp",   // ふわ
  beige: "images/mocopu-beige.webp",  // もこ
};

// キャラ1体ぶんのHTMLを作る（color: "blue" | "beige" / firstWord: 吹き出しの初期データ）
const createPlush = (color, firstWord) => `
  <div class="pw" data-say="${firstWord}">
    <div class="bub"></div>
    <img class="pl" src="${IMAGES[color]}" alt="もこぷー" draggable="false">
  </div>`.replace(/\n\s*/g, "");

// ふわ + もこ のふたり組
const createDuo = () =>
  createPlush("blue", "fuwa〜") + createPlush("beige", "Hy!");

// ヒーローと「なでて遊ぶ」セクションにふたりを配置
$("#heroDuo").innerHTML = createDuo();
$("#playDuo").innerHTML = createDuo();

// タイトル「Mocopu」を1文字ずつ <span> に分ける（--i = 何文字目か → CSSで動きをずらす）
$("#ttl").innerHTML = [..."Mocopu"]
  .map((char, index) => `<span style="--i:${index}">${char}</span>`)
  .join("");

// 赤帯（マーキー）の文字を8回くり返す
const MARQUEE_TEXT =
  'Secret Amusement park <span class="ms">✦</span> ' +
  'New friends! <span class="ms">✦</span> ' +
  'Mocopu <span class="ms">✦</span> ';
$("#mq").innerHTML = Array(8).fill(MARQUEE_TEXT).join("");


/* ==========================================================
   3. なでて遊ぶ（吹き出し・粒子・メーター）
   ========================================================== */

// タップしたときに出る言葉（ヒーロー用 / 「なでて遊ぶ」セクション用）
const HERO_WORDS = ["fuwa〜", "Hy!", "もこっ", "ふわ〜", "ぎゅっ♡"];
const PLAY_WORDS = ["fuwa〜", "moko!", "ぎゅっ♡", "mofu!", "♪"];

// ぽわっと広がる粒子の色
const PUFF_COLORS = ["#b9d3ee", "#e6cdae", "#fbefa6", "#f3b6a8"];

const MAX_PETS = 10;   // メーターが満タンになるなでた回数
let petCount = 0;      // いまのなでた回数
let hasBonus = false;  // 特典（シークレットステッカー）を獲得したか

// 特典を解放（フォームの確認画面に反映される）
const unlockBonus = () => { hasBonus = true; };

// (x, y) の位置から粒子を count 個ふわっと飛ばす
function puff(x, y, count = 9) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("div");
    dot.className = "pf";
    dot.style.cssText =
      `left:${x}px;top:${y}px;background:${PUFF_COLORS[i % 4]}`;
    document.body.append(dot);

    // 飛んでいく向き（角度）と距離
    const angle    = Math.random() * 6.28;
    const distance = 40 + Math.random() * 70;

    dot.animate(
      [
        { transform: "scale(1)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance - 30}px) scale(.2)`,
          opacity: 0,
        },
      ],
      { duration: 900, easing: "ease-out" }
    ).onfinish = () => dot.remove();   // 終わったら消す
  }
}

// キャラをクリック / タップしたとき
document.addEventListener("click", (event) => {
  const plush = event.target.closest(".pw");
  if (!plush) return;

  // ぷにっと動くアニメを最初から再生し直す
  plush.classList.remove("sq");
  void plush.offsetWidth;   // 再計算を強制（アニメをリセットするためのおまじない）
  plush.classList.add("sq");

  // 吹き出しの言葉をランダムに表示
  const inPlaySection = plush.closest("#play");
  const words = inPlaySection ? PLAY_WORDS : HERO_WORDS;
  plush.querySelector(".bub").textContent =
    words[Math.floor(Math.random() * words.length)];

  // タップした位置から粒子
  puff(event.clientX, event.clientY);

  // 「なでて遊ぶ」セクションだけメーターを進める
  if (inPlaySection) {
    petCount = Math.min(petCount + 1, MAX_PETS);
    $("#mt").style.width = petCount * 10 + "%";
    $("#rew").innerHTML = petCount < MAX_PETS
      ? `なでた回数：${petCount} / ${MAX_PETS}`
      : "🎉 ふわふわ度MAX！ 申し込み時に「シークレットステッカー」特典がつきます";

    // 10回に達したら、セクション中央で大きく粒子 + 特典解放
    if (petCount === MAX_PETS) {
      const rect = inPlaySection.getBoundingClientRect();
      puff(innerWidth / 2, rect.top + rect.height / 2, 30);
      unlockBonus();
    }
  }
});


/* ==========================================================
   4. スクロール演出
   ========================================================== */

const marquee     = $("#mq");    // 赤帯
const progressBar = $("#bar");   // 上部のプログレスバー

// スクロールするたびに実行
function onScroll() {
  const y = scrollY;

  // CSSから使えるようにスクロール量を渡す（黄色いカードの動きなど）
  document.documentElement.style.setProperty("--sy", y);

  // 上部のバー：ページのどこまで読んだか（%）
  progressBar.style.width =
    y / (document.body.scrollHeight - innerHeight) * 100 + "%";

  // 赤帯：スクロールに合わせて横に流れる（900pxでループ）
  marquee.style.transform = `translateX(${-y * .35 % 900}px)`;

  // ヒーローのキャラ：ふわ(0番目)・もこ(1番目)で別々に上下・回転
  $$("#heroDuo .pw").forEach((plush, i) => {
    const moveY  = y * (i ? -.12 : -.2);
    const rotate = y * (i ?  .02 : -.02);
    plush.style.transform = `translateY(${moveY}px) rotate(${rotate}deg)`;
  });
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();   // 読み込み時にも1回実行

// .rv の要素が画面に入ったら .in を付けて表示（1回だけ）
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    }
  }),
  { threshold: .15 }
);

// 3つごとに 0 / 0.1 / 0.2 秒ずらして、順番にふわっと出す
$$(".rv").forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * .1 + "s";
  revealObserver.observe(el);
});


/* ==========================================================
   5. ヒーローのマウス連動（傾き）
   ========================================================== */

// マウス / 指の横位置に合わせて、ふたりが逆向きに少し傾く
addEventListener("pointermove", (event) => {
  const tilt = (event.clientX / innerWidth - .5) * 10;
  $$("#heroDuo .pl").forEach((img, i) => {
    img.style.transform = `rotate(${tilt * (i ? -1 : 1)}deg)`;
  });
});


/* ==========================================================
   6. 申し込みフォーム（日時・人数・確認・完了）
   ========================================================== */

/* ---------- 6-1. 設定データ（日程・時間枠・料金・人数） ---------- */

// 日程：[日付, 曜日, 残り枠数]（0 = 満員）
const DATES = [
  ["11/21", "土",    4],
  ["11/22", "日",   12],
  ["11/23", "月・祝", 0],
];

// 時間枠
const TIME_SLOTS = ["10:00", "12:30", "15:00", "17:00"];

// 料金（a = おとな / c = こども / i = 3歳以下）
const PRICE = { a: 2200, c: 1200, i: 0 };

// いまの人数（初期値：おとな1名）
const COUNT = { a: 1, c: 0, i: 0 };

const MAX_PEOPLE = 8;   // 合計の上限人数

const formatYen = (value) => "¥" + value.toLocaleString();
const getTotal  = () => COUNT.a * PRICE.a + COUNT.c * PRICE.c;

// 選択中のラジオボタンの値を取得（未選択なら undefined）
const getChecked = (name) => $(`input[name=${name}]:checked`)?.value;


/* ---------- 6-2. 日にち・時間枠のボタンを作る ---------- */

$("#dates").innerHTML = DATES.map(([day, weekday, left]) => `
  <label class="chip">
    <input type="radio" name="dt" value="${day}(${weekday})" ${left ? "" : "disabled"}>
    <span>${day}(${weekday})<small>${left ? "残り" + left + "枠" : "満員"}</small></span>
  </label>`.replace(/\n\s*/g, "")).join("");

$("#slots").innerHTML = TIME_SLOTS.map((time) => `
  <label class="chip">
    <input type="radio" name="sl" value="${time}">
    <span>${time}〜</span>
  </label>`.replace(/\n\s*/g, "")).join("");


/* ---------- 6-3. 人数の ＋／− ボタン ---------- */

$$(".st button").forEach((button) => {
  button.onclick = () => {
    const kind   = button.dataset.k;     // a / c / i
    const change = +button.dataset.d;    // +1 or -1
    const next   = COUNT[kind] + change;

    const isBelowZero = next < 0;
    const isOverLimit = COUNT.a + COUNT.c + COUNT.i + change > MAX_PEOPLE && change > 0;
    if (isBelowZero || isOverLimit) return;

    COUNT[kind] = next;
    $("#v" + kind).textContent = next;
    $("#tot").textContent = formatYen(getTotal());
  };
});


/* ---------- 6-4. ステップ切り替え（1:入力 / 2:確認 / 3:完了） ---------- */

function showStep(stepNumber) {
  ["s1", "s2", "s3"].forEach((id, i) => {
    $("#" + id).classList.toggle("hid", i + 1 !== stepNumber);         // 該当ステップだけ表示
    $("#p" + (i + 1)).classList.toggle("on", i + 1 <= stepNumber);     // 進行バーを点灯
  });
  $("#entry").scrollIntoView();
}


/* ---------- 6-5. 「入力内容を確認する」 ---------- */

$("#toConf").onclick = () => {
  const name  = $("#nm").value.trim();
  const email = $("#em").value.trim();
  let isValid = true;

  // お名前
  $("#e-nm").textContent = name ? "" : (isValid = false, "お名前を入力してください");

  // メールアドレス（形式チェック）
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  $("#e-em").textContent = emailOk ? "" : (isValid = false, "正しいメールアドレスを入力してください");

  // 日にち・時間枠・おとなの人数
  let groupError = "";
  if (!getChecked("dt"))      groupError = "日にちを選んでください";
  else if (!getChecked("sl")) groupError = "時間枠を選んでください";
  else if (COUNT.a < 1)       groupError = "おとなは1名以上必要です";
  $("#e-g").textContent = groupError;
  if (groupError) isValid = false;

  if (!isValid) return;

  // 確認画面の1行（ラベル + 値）
  const row = (label, value) =>
    `<div class="row"><span>${label}</span><b>${value}</b></div>`;
  const escapeHtml = (text) => text.replace(/</g, "&lt;");

  $("#sum").innerHTML =
    row("日時", getChecked("dt") + " " + getChecked("sl") + "〜") +
    row("人数", `おとな${COUNT.a} / こども${COUNT.c} / 3歳以下${COUNT.i}`) +
    row("お迎えの子", getChecked("col")) +
    row("お名前", escapeHtml(name)) +
    row("メール", escapeHtml(email)) +
    (hasBonus ? row("特典", "シークレットステッカー 🎁") : "") +
    `<div class="tot"><span>合計</span><b>${formatYen(getTotal())}</b></div>`;

  showStep(2);
};


/* ---------- 6-6. 「修正する」 ---------- */

$("#back").onclick = () => showStep(1);


/* ---------- 6-7. 「この内容で申し込む」（デモ：送信はしない） ---------- */

$("#go").onclick = () => {
  // 予約番号（ランダム6文字）
  $("#tn").textContent =
    "MCP-" + Math.random().toString(36).slice(2, 8).toUpperCase();

  // チケットの要約
  $("#tsum").textContent =
    getChecked("dt") + " " + getChecked("sl") + "〜 ／ " +
    (COUNT.a + COUNT.c + COUNT.i) + "名 ／ " + formatYen(getTotal());

  // QRコード風の模様（11×11のマスをランダムに塗る）
  $("#qr").innerHTML = Array.from(
    { length: 121 },
    () => `<i class="${Math.random() < .45 ? "o" : ""}"></i>`
  ).join("");

  showStep(3);

  // 完了のお祝い粒子
  puff(innerWidth / 2, innerHeight / 3, 36);
};
