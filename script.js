// 제품 색상별 사진과 모델 번호
const models = {
  white: { file: "s1-white.jpg", label: "화이트 · 9501", color: "흰색" },
  blue: { file: "s1-blue.jpg", label: "블루 · 9521", color: "파란색" },
  green: { file: "s1-green.jpg", label: "그린 · 9541", color: "초록색" },
  red: { file: "s1-red.jpg", label: "레드 · 9531", color: "빨간색" }
};
const photo = document.getElementById("product-image");
const caption = document.getElementById("product-caption");
const swatches = document.querySelectorAll(".swatch");

// 자동 전환 간격(밀리초)과 가로 슬라이드 효과
const slideDelay = 3000;
const modelOrder = Object.keys(models);
const viewport = photo.parentElement;
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentSlide = 0;
let timer;
let hovering = false;
let incomingAnimation;
let outgoingPhoto;

function showModel(index) {
  if (index === currentSlide) return;

  incomingAnimation?.cancel();
  outgoingPhoto?.remove();
  if (!motionPreference.matches) {
    const previous = photo.cloneNode();
    previous.removeAttribute("id");
    previous.classList.add("outgoing-photo");
    previous.alt = "";
    previous.setAttribute("aria-hidden", "true");
    viewport.append(previous);
    outgoingPhoto = previous;
    const timing = { duration: 460, easing: "ease-in-out", fill: "both" };
    const exit = previous.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], timing);
    exit.onfinish = () => previous.remove();
    incomingAnimation = photo.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], timing);
  }

  currentSlide = index;
  const key = modelOrder[index];
  const model = models[key];
  photo.src = "images/" + model.file;
  photo.alt = "Thermo Scientific S1 피펫에이드 " + model.color + " 모델";
  caption.textContent = model.label;
  swatches.forEach((item) => item.setAttribute("aria-pressed", item.dataset.model === key));
}

function scheduleSlide() {
  window.clearTimeout(timer);
  if (motionPreference.matches || hovering || document.hidden) return;

  timer = window.setTimeout(() => {
    showModel((currentSlide + 1) % modelOrder.length);
    scheduleSlide();
  }, slideDelay);
}

swatches.forEach((swatch) => swatch.addEventListener("click", () => {
  showModel(modelOrder.indexOf(swatch.dataset.model));
  scheduleSlide();
}));
viewport.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "touch") return;
  hovering = true;
  scheduleSlide();
});
viewport.addEventListener("pointerleave", () => {
  hovering = false;
  scheduleSlide();
});
document.addEventListener("visibilitychange", scheduleSlide);
motionPreference.addEventListener("change", scheduleSlide);
scheduleSlide();

// 터치나 키보드로도 구성 사진의 색상을 열고 닫습니다.
document.querySelectorAll(".photo-preview").forEach((button) => {
  button.addEventListener("click", () => {
    button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
  });
});

// 검색어와 이동할 영역을 연결합니다.
const destinations = [
  ["overview", "피펫에이드 피펫 필러 제품 소개 s1 pipet filler thermo fisher 색상 화이트 블루 그린 레드 9501 9521 9541 9531"],
  ["about", "피펫에이드란? 실험 장비 배지 세포배양 시약"],
  ["features", "주요 기능 배터리 충전 필터 호환 속도 lcd 사양"],
  ["structure", "구성 장비 구성 작동 원리 공기 압력 펌프 용도 사진"],
  ["guide", "사용 방법 사용법 영상 동영상 연결 트리거"],
  ["practice", "체험 실습 흡입 분주 목표 눈금"]
];
const searchStatus = document.getElementById("search-status");

document.getElementById("search").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.getElementById("keyword").value.trim().toLowerCase();
  const match = query && destinations.find(([, keywords]) =>
    query.split(/\s+/).every((word) => keywords.includes(word))
  );

  if (!match) {
    alert("검색하신 내용이 사이트 본문에 존재하지 않습니다.");
    return;
  }
  searchStatus.textContent = "";
  window.location.hash = match[0];
  document.getElementById(match[0]).focus({ preventScroll: true });
});

// 피펫과 받는 용기의 양을 따로 기록합니다.
const pipetLimit = 5;
const cupLimit = 10;
const target = document.getElementById("target");
const speed = document.getElementById("speed");
const status = document.getElementById("sim-status");
let pipet = 0;
let cup = 0;

function render(message) {
  document.getElementById("pipet-fill").style.height = (pipet / pipetLimit * 100) + "%";
  document.getElementById("cup-fill").style.height = (cup / cupLimit * 100) + "%";
  document.getElementById("pipet-value").textContent = pipet + "칸";
  document.getElementById("cup-value").textContent = cup + "칸";
  status.textContent = message;
}

document.getElementById("aspirate").addEventListener("click", () => {
  const amount = Math.min(Number(speed.value), pipetLimit - pipet);
  pipet += amount;
  render(amount ? amount + "칸 흡입했습니다." : "피펫이 가득 찼습니다. 분주해 보세요.");
});

document.getElementById("dispense").addEventListener("click", () => {
  const amount = Math.min(Number(speed.value), pipet, cupLimit - cup);
  if (!amount) {
    render(pipet ? "받는 용기가 가득 찼습니다. 다시 시작해 보세요." : "먼저 액체를 흡입하세요.");
    return;
  }

  pipet -= amount;
  cup += amount;
  const difference = Number(target.value) - cup;

  if (difference === 0) {
    render("성공! 목표량 " + cup + "칸을 옮겼습니다.");
  } else if (difference > 0) {
    render("목표까지 " + difference + "칸 남았습니다.");
  } else {
    render("목표를 " + (-difference) + "칸 넘겼습니다. 다시 시작해 보세요.");
  }
});

function reset() {
  pipet = 0;
  cup = 0;
  render("목표는 " + target.value + "칸입니다. 흡입부터 시작하세요.");
}
target.addEventListener("change", reset);
document.getElementById("reset").addEventListener("click", reset);
