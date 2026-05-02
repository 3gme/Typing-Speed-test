const optionsMenus = Array.from(
  document.querySelectorAll("[options-menu-toggler]"),
);
const defficulties = Array.from(optionsMenus[0].querySelectorAll("li"));
const optionsDef = document.querySelector("[Defficulty]");
const optionsTime = document.querySelector("[time]");
const bestWPM = document.querySelector("[Best-WPM]");
const currentWPM = document.querySelector("[WPM]");
const currentAccuracy = document.querySelector("[accuracy]");
const currentTime = document.querySelector("[time]");
const WPM = document.querySelector("[WPM]");
const Accuracy = document.querySelector("[accuracy]");
const Timer = document.querySelector("[time]");
const blurScreen = document.querySelector("[blur-screen]");
const startBtn = document.querySelector("[start-btn]");
const hideAll = document.querySelector("[hide-all]");
const resultCard = document.querySelector("[result-card]");
const goAgain = document.querySelector("[go-again]");
const restartTest = document.querySelector("[restart-test]");

const textdev = document.getElementById("text");
var input = document.getElementById("input");

var easy, hard, medium, text;
var wpmLocalStorage = null,
  accuracyLocalStorage = null,
  bestwpm = null;
var defficulityIntered = "easy";
var time = "Timed(60s)";

function getDataFromLocalStorage() {
  bestwpm = JSON.parse(localStorage.getItem("bestwpm"));
  wpmLocalStorage = JSON.parse(localStorage.getItem("typing_wpm"));
  accuracyLocalStorage = JSON.parse(localStorage.getItem("typing_accuracy"));
  if ((wpmLocalStorage === null || wpmLocalStorage, isNaN()))
    bestWPM.textContent = "--";
  else bestWPM.textContent = wpmLocalStorage;
}

function sendDataToLocalStorage(wpm, accuracy) {
  let oldBest = JSON.parse(localStorage.getItem("bestwpm"));
  if (wpm > +oldBest) {
    localStorage.setItem("bestwpm", JSON.stringify(+wpm));
    bestWPM.textContent = `${wpm} WPM`;
  }

  localStorage.setItem("typing_wpm", JSON.stringify(+wpm));
  localStorage.setItem("typing_accuracy", JSON.stringify(+accuracy));
}

optionsMenus.forEach((ele, i) => {
  ele.addEventListener("click", (ev) => {
    const menu = ele.querySelector("[options-menu]");
    menu.classList.toggle("active");
    let Lis = Array.from(menu.querySelectorAll("li"));

    Lis.forEach((li) => {
      li.addEventListener("click", (e) => {
        Lis.forEach((LLii) => {
          LLii.querySelector(".circle").classList.remove("active");
          LLii.classList.remove("active");
        });
        li.querySelector(".circle").classList.add("active");
        li.classList.add("active");
        let p = li.querySelector("p");
        let pp = ele.querySelector("p");
        pp.innerHTML = p.innerHTML;
        if (i === 0) defficulityIntered = p.innerHTML.toLowerCase();
        else if (i === 1) time = p.innerHTML;
      });
    });
  });
});

async function getData() {
  const res = await fetch(
    "https://mahmoud-ezzat-elagamy.github.io/Typing-Speed-test/assets/data.json",
  );
  const data = await res.json();
  return data;
}

async function getText() {
  const data = await getData();
  easy = data["easy"];
  hard = data["hard"];
  medium = data["medium"];
  let rndNum = Math.ceil(Math.random() * 9);
  if (defficulityIntered === "easy") text = easy[rndNum].text;
  else if (defficulityIntered === "medium") text = medium[rndNum].text;
  else if (defficulityIntered === "hard") text = hard[rndNum].text;
  console.log("text:", text);
  return text;
}

async function updateText() {
  var text = await getText();
  textdev.innerHTML = "";

  const chars = text.split("");
  chars.forEach((char) => {
    let span = document.createElement("span");
    span.textContent = char;
    span.classList.add("char");
    textdev.appendChild(span);
  });
}

defficulties.forEach((ele, i) => {
  ele.addEventListener("click", () => {
    if (i === 0) defficulityIntered = "easy";
    else if (i === 1) defficulityIntered = "easy";
    else if (i === 2) defficulityIntered = "easy";

    main();
  });
});

getDataFromLocalStorage();
updateWpmAndAccuracy(wpmLocalStorage, accuracyLocalStorage);

// there are two options
// 1- timed with time x
// 2- untill the passage ends

async function main() {
  hideAll.classList.remove("hidden");
  resultCard.classList.add("hidden");
  clearInterval(intervalID);
  Timer.textContent = "00";
  await getText();
  await updateText();
  blurScreen.classList.add("flex");
  blurScreen.classList.remove("hidden");
}

main();

function updateWpmAndAccuracy(wpm, accuracy) {
  if (wpm === null) WPM.textContent = "--";
  else WPM.textContent = wpm;
  if (accuracy === null || Number.isNaN(accuracy)) Accuracy.textContent = "--";
  else Accuracy.textContent = `${accuracy} %`;
  bestwpm = JSON.parse(localStorage.getItem("bestwpm"));
  if (bestwpm) bestWPM.textContent = `${bestwpm} WPM`;
  else bestWPM.textContent = "--";
}

// start the text by clicking the blur screen or the button
document.addEventListener("click", (e) => {
  if (e.target === blurScreen || e.target === startBtn) {
    console.log(e.target);
    blurScreen.classList.remove("flex");
    blurScreen.classList.add("hidden");
    input.focus();

    if (time === "Timed(60s)") {
      duration = 60;
      TimerModeStart(duration);
    } else PassageModeStart(Date.now());
  }
});
var intervalID = null;
// 1- timed with time x
function TimerModeStart(duration) {
  let timer = duration;
  intervalID = setInterval(() => {
    timer--;
    Timer.textContent = timer;
    if (timer <= 0) finishTest();
  }, 1000);

  // handling the input
  let i = 0,
    correct = 0,
    wrong = 0,
    finished = false;
  const chars = document.querySelectorAll(".char");
  chars[i].classList.add("active");

  function handleTyping(e) {
    if (finished) return;

    if (e.key.length > 1 && e.key !== "Backspace") return;

    // BACKSPACE
    if (e.key === "Backspace") {
      if (i === 0) return;

      chars[i].classList.remove("active");
      i--;
      chars[i].classList.remove("correct", "wrong");
      chars[i].classList.add("active");
      return;
    }

    // PREVENT OVERFLOW
    if (i >= chars.length) return;

    // CHECK CHARACTER
    if (e.key === chars[i].textContent) {
      chars[i].classList.add("correct");
      correct++;
    } else {
      chars[i].classList.add("wrong");
      wrong++;
    }

    chars[i].classList.remove("active");
    i++;

    if (i < chars.length) {
      chars[i].classList.add("active");
    } else {
      finishTest();
    }
  }

  input.addEventListener("keydown", handleTyping);

  function finishTest() {
    if (finished) return;
    finished = true;

    clearInterval(intervalID);
    input.removeEventListener("keydown", handleTyping);
    input.blur();

    if (timer === 0) minutes = duration / 60;
    else minutes = (duration - timer) / 60;
    const wpm = Math.round(correct / 5 / minutes);
    const accuracy = Math.round((correct / (correct + wrong)) * 100);
    const oldBest = JSON.parse(localStorage.getItem("bestwpm"));
    sendDataToLocalStorage(wpm, accuracy);
    updateWpmAndAccuracy(wpm, accuracy);
    showResults(wpm, accuracy, oldBest, correct, wrong);
    console.log("Finished:", wpm, accuracy);
  }
}

// 2- untill the passage ends
function PassageModeStart(startingDate) {
  let startTime = startingDate;

  let i = 0,
    correct = 0,
    wrong = 0,
    finished = false;
  const chars = document.querySelectorAll(".char");
  chars[i].classList.add("active");

  // TIMER (count UP)
  intervalID = setInterval(() => {
    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    Timer.textContent = elapsedSeconds;
  }, 1000);

  function handleTyping(e) {
    if (finished) return;

    if (e.key.length > 1 && e.key !== "Backspace") return;

    // BACKSPACE
    if (e.key === "Backspace") {
      if (i === 0) return;

      chars[i].classList.remove("active");
      i--;
      chars[i].classList.remove("correct", "wrong");
      chars[i].classList.add("active");
      return;
    }

    // PREVENT OVERFLOW
    if (i >= chars.length) return;

    // CHECK CHARACTER
    if (e.key === chars[i].textContent) {
      chars[i].classList.add("correct");
      correct++;
    } else {
      chars[i].classList.add("wrong");
      wrong++;
    }

    chars[i].classList.remove("active");
    i++;

    if (i < chars.length) {
      chars[i].classList.add("active");
    } else {
      finishTest();
    }
  }

  input.addEventListener("keydown", handleTyping);

  function finishTest() {
    if (finished) return;
    finished = true;

    clearInterval(intervalID);
    input.removeEventListener("keydown", handleTyping);
    input.blur();

    const minutes = (Date.now() - startTime) / 1000 / 60;
    const wpm = Math.round(correct / 5 / minutes);
    const accuracy = Math.round((correct / (correct + wrong)) * 100);
    const oldBest = JSON.parse(localStorage.getItem("bestwpm"));

    updateWpmAndAccuracy(wpm, accuracy);
    sendDataToLocalStorage(wpm, accuracy);
    showResults(wpm, accuracy, oldBest, correct, wrong);
    console.log("Finished (Passage):", wpm, accuracy);
  }
}

function showResults(wpm, accuracy, oldBest, correct, wrong) {
  const wpmbox = document.querySelector("[text-completed-wpm]");
  const accuracyBox = document.querySelector("[text-completed-accuracy]");
  const charspans = Array.from(
    document.querySelectorAll("[text-completed-chars] span"),
  );

  hideAll.classList.add("hidden");
  resultCard.classList.remove("hidden");
  wpmbox.textContent = wpm;
  accuracyBox.textContent = `${accuracy} %`;
  charspans[0].textContent = correct;
  charspans[2].textContent = wrong;

  const imgOfNewRecord = Array.from(
    document.querySelectorAll("[decoration-new-wpm]"),
  );
  const imgOfNormalComplete = Array.from(
    document.querySelectorAll("[decoration-Task-Complete]"),
  );
  const topImage = document.querySelector("[top-image]");
  const h2Place = document.querySelector("[result-card] > h2");
  const pPlace = document.querySelector("[result-card] > p");

  if (oldBest > wpm) {
    topImage.src = "./assets/images/icon-completed.svg";
    topImage.classList.add("image-shadow");
    imgOfNewRecord.forEach((img) => {
      img.classList.add("hidden");
    });
    imgOfNormalComplete.forEach((img) => {
      img.classList.remove("hidden");
    });
    h2Place.textContent = "Test Complete!";
    pPlace.textContent = "Solid run. Keep pushing to beat you high score.";
  } else {
    topImage.src = "./assets/images/icon-new-pb.svg";
    topImage.classList.remove("image-shadow");
    imgOfNewRecord.forEach((img) => {
      img.classList.remove("hidden");
    });
    imgOfNormalComplete.forEach((img) => {
      img.classList.add("hidden");
    });
    h2Place.textContent = "High Score Smashed";
    pPlace.textContent = "You're getting faster. That was incredible typing.";
  }
}

goAgain.addEventListener("click", (e) => {
  main();
});
restartTest.addEventListener("click", (e) => {
  main();
});
