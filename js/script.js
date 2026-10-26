const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const IMG = {
  blue: "images/mocopu-blue.webp",
  beige: "images/mocopu-beige.webp",
};

const plush = (color, greeting) =>
  `<div class="pw" data-say="${greeting}"><div class="bub"></div><img class="pl" src="${IMG[color]}" alt="もこぷー" draggable="false"></div>`;
const duo = () => plush("blue", "fuwa〜") + plush("beige", "Hy!");

$("#heroDuo").innerHTML = duo();
$("#playDuo").innerHTML = duo();
$("#ttl").innerHTML = [..."Mocopu"]
  .map((character, index) => `<span style="--i:${index}">${character}</span>`)
  .join("");
$("#mq").innerHTML = Array(8)
  .fill(
    'Secret Amusement park <span class="ms">✦</span> New friends! <span class="ms">✦</span> Mocopu <span class="ms">✦</span> ',
  )
  .join("");

let n = 0;
const says2 = ["fuwa〜", "moko!", "ぎゅっ♡", "mofu!", "♪"];
const says = ["fuwa〜", "Hy!", "もこっ", "ふわ〜", "ぎゅっ♡"];
const cols = ["#b9d3ee", "#e6cdae", "#fbefa6", "#f3b6a8"];

function puff(x, y, count = 9) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("div");
    dot.className = "pf";
    dot.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]}`;
    document.body.append(dot);

    const angle = Math.random() * 6.28;
    const radius = 40 + Math.random() * 70;
    dot
      .animate(
        [
          { transform: "scale(1)", opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * radius}px,${Math.sin(angle) * radius - 30}px) scale(.2)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: "ease-out" },
      )
      .onfinish = () => dot.remove();
  }
}

document.addEventListener("click", (event) => {
  const plushElement = event.target.closest(".pw");
  if (!plushElement) return;

  plushElement.classList.remove("sq");
  void plushElement.offsetWidth;
  plushElement.classList.add("sq");

  const messages = plushElement.closest("#play") ? says2 : says;
  plushElement.querySelector(".bub").textContent =
    messages[Math.random() * messages.length | 0];
  puff(event.clientX, event.clientY);

  if (plushElement.closest("#play")) {
    n = Math.min(n + 1, 10);
    $("#mt").style.width = n * 10 + "%";
    $("#rew").innerHTML =
      n < 10
        ? `なでた回数：${n} / 10`
        : "🎉 ふわふわ度MAX！ 申し込み時に「シークレットステッカー」特典がつきます";

    if (n == 10) {
      const playSection = $("#play").getBoundingClientRect();
      puff(innerWidth / 2, playSection.top + playSection.height / 2, 30);
      unlock();
    }
  }
});

const mq = $("#mq");
const bar = $("#bar");

function onS() {
  const y = scrollY;
  document.documentElement.style.setProperty("--sy", y);
  bar.style.width =
    (y / (document.body.scrollHeight - innerHeight)) * 100 + "%";
  mq.style.transform = `translateX(${-y * 0.35 % 900}px)`;
  $$("#heroDuo .pw").forEach((plushElement, index) => {
    plushElement.style.transform = `translateY(${y * (index ? -0.12 : -0.2)}px) rotate(${y * (index ? 0.02 : -0.02)}deg)`;
  });
}

addEventListener("scroll", onS, { passive: true });
onS();

const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }),
  { threshold: 0.15 },
);

$$(".rv").forEach((element, index) => {
  element.style.transitionDelay = (index % 3) * 0.1 + "s";
  io.observe(element);
});

addEventListener("pointermove", (event) => {
  const x = (event.clientX / innerWidth - 0.5) * 10;
  $$("#heroDuo .pl").forEach((plushElement, index) => {
    plushElement.style.transform = `rotate(${x * (index ? -1 : 1)}deg)`;
  });
});

const dates = [
  ["11/21", "土", 4],
  ["11/22", "日", 12],
  ["11/23", "月・祝", 0],
];
const timeSlots = ["10:00", "12:30", "15:00", "17:00"];

$("#dates").innerHTML = dates
  .map(
    (date) =>
      `<label class="chip"><input type="radio" name="dt" value="${date[0]}(${date[1]})" ${date[2] ? "" : "disabled"}><span>${date[0]}(${date[1]})<small>${date[2] ? "残り" + date[2] + "枠" : "満員"}</small></span></label>`,
  )
  .join("");
$("#slots").innerHTML = timeSlots
  .map(
    (time) =>
      `<label class="chip"><input type="radio" name="sl" value="${time}"><span>${time}〜</span></label>`,
  )
  .join("");

const prices = { a: 2200, c: 1200, i: 0 };
const attendees = { a: 1, c: 0, i: 0 };
const yen = (value) => "¥" + value.toLocaleString();
const total = () => attendees.a * prices.a + attendees.c * prices.c;

$$(".st button").forEach(
  (button) =>
    (button.onclick = () => {
      const key = button.dataset.k;
      const change = +button.dataset.d;
      const value = attendees[key] + change;

      if (
        value < 0 ||
        (attendees.a + attendees.c + attendees.i + change > 8 && change > 0)
      ) {
        return;
      }

      attendees[key] = value;
      $("#v" + key).textContent = value;
      $("#tot").textContent = yen(total());
    }),
);

let bonus = false;
const unlock = () => (bonus = true);
const val = (name) => $(`input[name=${name}]:checked`)?.value;
const step = (currentStep) => {
  ["s1", "s2", "s3"].forEach((section, index) => {
    $("#" + section).classList.toggle("hid", index + 1 != currentStep);
    $("#p" + (index + 1)).classList.toggle("on", index + 1 <= currentStep);
  });
  $("#entry").scrollIntoView();
};

$("#toConf").onclick = () => {
  let ok = true;
  const name = $("#nm").value.trim();
  const email = $("#em").value.trim();

  $("#e-nm").textContent = name
    ? ""
    : ((ok = false), "お名前を入力してください");
  $("#e-em").textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    ? ""
    : ((ok = false), "正しいメールアドレスを入力してください");

  let groupError = "";
  if (!val("dt")) groupError = "日にちを選んでください";
  else if (!val("sl")) groupError = "時間枠を選んでください";
  else if (attendees.a < 1) groupError = "おとなは1名以上必要です";

  $("#e-g").textContent = groupError;
  if (groupError) ok = false;
  if (!ok) return;

  const row = (label, value) =>
    `<div class="row"><span>${label}</span><b>${value}</b></div>`;
  $("#sum").innerHTML =
    row("日時", val("dt") + " " + val("sl") + "〜") +
    row(
      "人数",
      `おとな${attendees.a} / こども${attendees.c} / 3歳以下${attendees.i}`,
    ) +
    row("お迎えの子", val("col")) +
    row("お名前", name.replace(/</g, "&lt;")) +
    row("メール", email.replace(/</g, "&lt;")) +
    (bonus ? row("特典", "シークレットステッカー 🎁") : "") +
    `<div class="tot"><span>合計</span><b>${yen(total())}</b></div>`;
  step(2);
};

$("#back").onclick = () => step(1);
$("#go").onclick = () => {
  $("#tn").textContent =
    "MCP-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  $("#tsum").textContent =
    val("dt") +
    " " +
    val("sl") +
    "〜 ／ " +
    (attendees.a + attendees.c + attendees.i) +
    "名 ／ " +
    yen(total());
  $("#qr").innerHTML = Array.from(
    { length: 121 },
    () => `<i class="${Math.random() < 0.45 ? "o" : ""}"></i>`,
  ).join("");
  step(3);
  puff(innerWidth / 2, innerHeight / 3, 36);
};
