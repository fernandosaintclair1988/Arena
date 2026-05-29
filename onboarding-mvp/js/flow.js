(function () {
  "use strict";

  var SCREENS = {
    welcome: { showProgress: false, showBack: false, step: 0 },
    eduWhy: { showProgress: true, showBack: true, step: 1 },
    productCard: { showProgress: true, showBack: true, step: 2 },
    amountStep: { showProgress: true, showBack: true, step: 3 },
    confirmStep: { showProgress: false, showBack: true, step: 3 },
    firstWin: { showProgress: false, showBack: false, step: 3 },
    day7Checkin: { showProgress: false, showBack: false, step: 0 },
    secondAppPrompt: { showProgress: false, showBack: false, step: 0 },
    done: { showProgress: false, showBack: false, step: 0 },
  };

  var FLOW = {
    welcome: "eduWhy",
    eduWhy: "productCard",
    productCard: "amountStep",
    amountStep: "confirmStep",
    confirmStep: "firstWin",
    firstWin: null,
    day7Checkin: "secondAppPrompt",
    secondAppPrompt: "done",
    done: null,
  };

  var BACK = {
    eduWhy: "welcome",
    productCard: "eduWhy",
    amountStep: "productCard",
    confirmStep: "amountStep",
  };

  var currentScreen = "welcome";
  var history = [];
  var completedSecondApp = false;

  var screenEls = document.querySelectorAll("[data-screen]");
  var progressTrack = document.getElementById("progress-track");
  var screenNav = document.getElementById("screen-nav");
  var backBtn = document.getElementById("btn-back");
  var stepLabel = document.getElementById("step-label");
  var dots = document.querySelectorAll(".progress-dot");

  function getConfig(name) {
    return SCREENS[name] || SCREENS.welcome;
  }

  function updateProgress(step) {
    var steps = document.querySelectorAll(".progress-step");
    steps.forEach(function (el, index) {
      el.classList.remove("is-done", "is-active");
      if (index + 1 < step) {
        el.classList.add("is-done");
      } else if (index + 1 === step) {
        el.classList.add("is-active");
      }
    });

    dots.forEach(function (dot, index) {
      dot.classList.toggle("is-filled", index < step);
    });

    if (stepLabel) {
      stepLabel.textContent = step > 0 ? "Passo " + step + " de 3" : "";
    }
  }

  function showScreen(name) {
    if (!SCREENS[name]) {
      return;
    }

    currentScreen = name;
    var config = getConfig(name);

    screenEls.forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.screen === name);
    });

    if (progressTrack) {
      progressTrack.classList.toggle("progress-track--hidden", !config.showProgress);
    }

    if (screenNav) {
      screenNav.classList.toggle("screen-nav--hidden", !config.showBack);
    }

    updateProgress(config.step);

    var activeScreen = document.querySelector('[data-screen="' + name + '"]');
    if (activeScreen) {
      var heading = activeScreen.querySelector("[data-focus-target]");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }

    if (name === "done") {
      var doneTitle = document.getElementById("done-title");
      if (doneTitle) {
        doneTitle.textContent = completedSecondApp
          ? "Segunda aplicação feita!"
          : "Demo concluída";
      }
    }
  }

  function goTo(name, pushHistory) {
    if (pushHistory !== false && currentScreen !== name) {
      history.push(currentScreen);
    }
    showScreen(name);
  }

  function goNext() {
    var next = FLOW[currentScreen];
    if (next) {
      goTo(next);
    }
  }

  function goBack() {
    var prev = BACK[currentScreen];
    if (prev) {
      goTo(prev, false);
      history.pop();
    }
  }

  function resetFlow() {
    history = [];
    completedSecondApp = false;
    showScreen("welcome");
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target) {
      return;
    }

    var action = target.dataset.action;

    switch (action) {
      case "next":
        if (currentScreen === "secondAppPrompt") {
          completedSecondApp = true;
        }
        goNext();
        break;
      case "back":
        goBack();
        break;
      case "simulate-day7":
        goTo("day7Checkin");
        break;
      case "skip-second":
        completedSecondApp = false;
        goTo("done");
        break;
      case "restart":
        resetFlow();
        break;
      case "toggle-saiba-mais":
        event.preventDefault();
        document.getElementById("edu-expand").classList.toggle("is-visible");
        target.setAttribute(
          "aria-expanded",
          document.getElementById("edu-expand").classList.contains("is-visible")
        );
        break;
      default:
        break;
    }
  });

  showScreen("welcome");
})();
