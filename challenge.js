  const PLAYER_PORTRAITS = {
  lucas: "./images/player-portraits/lucas-moreno.png",
  ethan: "./images/player-portraits/ethan-brooks.png",
  mateo: "./images/player-portraits/mateo-silva.png",

  reed: "./images/player-portraits/alex-reed.png",
  costa: "./images/player-portraits/daniel-costa.png",
  walker: "./images/player-portraits/sam-walker.png",
  park: "./images/player-portraits/noah-park.png",
  bennett: "./images/player-portraits/oliver-bennett.png"
};

/* =========================
   Three transfer targets
========================= */

const targets = [
  {
    id: "lucas",
    name: "Lucas Moreno",
    position: "Striker",
    age: 24,
    fee: 40,
    years: 5,
    wages: 5,
    paymentNow: 20
  },
  {
    id: "ethan",
    name: "Ethan Brooks",
    position: "Midfielder",
    age: 26,
    fee: 30,
    years: 5,
    wages: 6,
    paymentNow: 15
  },
  {
    id: "mateo",
    name: "Mateo Silva",
    position: "Defender",
    age: 23,
    fee: 50,
    years: 5,
    wages: 4,
    paymentNow: 25
  }
];

/* =========================
   Five squad players
========================= */

const squad = [
  {
    id: "reed",
    name: "Alex Reed",
    position: "Midfielder",
    age: 27,
    offer: 25,
    bookValue: 10,
    wages: 3
  },
  {
    id: "costa",
    name: "Daniel Costa",
    position: "Defender",
    age: 25,
    offer: 12,
    bookValue: 8,
    wages: 2
  },
  {
    id: "walker",
    name: "Sam Walker",
    position: "Forward",
    age: 29,
    offer: 18,
    bookValue: 6,
    wages: 4
  },
  {
    id: "park",
    name: "Noah Park",
    position: "Winger",
    age: 22,
    offer: 8,
    bookValue: 7,
    wages: 1
  },
  {
    id: "bennett",
    name: "Oliver Bennett",
    position: "Goalkeeper",
    age: 30,
    offer: 10,
    bookValue: 4,
    wages: 2
  }
];

const STARTING_CASH = 35;
const STARTING_ROOM = 10;
const STORAGE_KEY = "btt-three-target-challenge-v1";

const $ = (id) => document.getElementById(id);
const dialog = $("decision-dialog");

let dialogTrigger = null;

/* =========================
   Save and restore
========================= */

function loadPlan() {
  const emptyPlan = {
    targetId: null,
    sales: []
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved || typeof saved !== "object") {
      return emptyPlan;
    }

    const validTarget = targets.some((player) => {
      return player.id === saved.targetId;
    });

    const validSales = Array.isArray(saved.sales)
      ? saved.sales.filter((id) => {
          return squad.some((player) => player.id === id);
        })
      : [];

    return {
      targetId: validTarget ? saved.targetId : null,
      sales: [...new Set(validSales)]
    };
  } catch {
    return emptyPlan;
  }
}

let plan = loadPlan();

function savePlan() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));

    $("save-note").textContent =
      "Your plan is saved in this browser.";
  } catch {
    $("save-note").textContent =
      "Browser saving is unavailable. Your plan will last for this visit.";
  }
}

/* =========================
   Helpers and calculations
========================= */

function money(value) {
  return `${value < 0 ? "−" : ""}£${Math.abs(value)}m`;
}

function positiveMoney(value) {
  return value > 0 ? `+${money(value)}` : money(value);
}

function getTarget(currentPlan = plan) {
  return targets.find((player) => {
    return player.id === currentPlan.targetId;
  }) || null;
}

function calculate(currentPlan = plan) {
  const target = getTarget(currentPlan);

  const soldPlayers = squad.filter((player) => {
    return currentPlan.sales.includes(player.id);
  });

  const saleReceipts = soldPlayers.reduce((sum, player) => {
    return sum + player.offer;
  }, 0);

  const saleProfit = soldPlayers.reduce((sum, player) => {
    return sum + player.offer - player.bookValue;
  }, 0);

  const wagesSaved = soldPlayers.reduce((sum, player) => {
    return sum + player.wages;
  }, 0);

  const annualCost = target
    ? target.fee / target.years + target.wages
    : 0;

  const cashCost = target
    ? target.paymentNow + target.wages
    : 0;

  return {
    target,
    soldPlayers,
    saleReceipts,
    saleProfit,
    wagesSaved,
    annualCost,
    cashCost,

    cash:
      STARTING_CASH - cashCost + saleReceipts + wagesSaved,

    room:
      STARTING_ROOM - annualCost + saleProfit + wagesSaved
  };
}

/* =========================
   Default avatar markup
========================= */

function avatarMarkup(player, large = false) {
  const initials = player.name
    .split(" ")
    .map((part) => part[0])
    .join("");

  // Use the larger Lucas portrait on his transfer target card.
  const portrait = player.id === "lucas" && large
    ? "./images/player-portraits/lucas-moreno-large.png"
    : PLAYER_PORTRAITS[player.id];

  return `
    <div class="avatar-wrap ${large ? "target-avatar" : ""}">
      <img
        src="${portrait}"
        alt=""
        width="${large ? 90 : 48}"
        height="${large ? 90 : 48}"
      >

      <span class="avatar-fallback" aria-hidden="true" hidden>
        ${initials}
      </span>
    </div>
  `;
}


function setUpImageFallbacks() {
  document.querySelectorAll(".avatar-wrap img").forEach((image) => {
    const fallback = image.nextElementSibling;

    function showFallback() {
      image.hidden = true;
      fallback.hidden = false;
    }

    image.addEventListener("error", showFallback);

    // Handle an image that failed before the listener was attached.
    if (image.complete && image.naturalWidth === 0) {
      showFallback();
    }
  });
}

/* =========================
   Render target cards
========================= */

function buildTargets() {
  $("target-list").innerHTML = targets.map((player) => {
    const annualCost = player.fee / player.years + player.wages;
    const cashCost = player.paymentNow + player.wages;

    return `
      <article class="target-card" id="target-${player.id}">
        <div class="target-topline">
          <span class="position-tag">${player.position}</span>
          <span
            class="selection-label"
            id="selection-${player.id}"
          >
            Available
          </span>
        </div>

        ${avatarMarkup(player, true)}

        <h3>${player.name}</h3>
        <p class="target-subtitle">${player.position} · Age ${player.age}</p>

        <dl class="target-stats">
          <div>
            <dt>Transfer fee</dt>
            <dd>${money(player.fee)}</dd>
          </div>

          <div>
            <dt>Contract length</dt>
            <dd>${player.years} years</dd>
          </div>

          <div>
            <dt>Annual wages</dt>
            <dd>${money(player.wages)}</dd>
          </div>

          <div>
            <dt>Fee paid this season</dt>
            <dd>${money(player.paymentNow)}</dd>
          </div>
        </dl>

        <div class="target-impact">
          <div>
            <span>Annual cost</span>
            <strong>${money(annualCost)}</strong>
          </div>

          <div>
            <span>Cash this season</span>
            <strong>${money(cashCost)}</strong>
          </div>
        </div>

        <p class="small">
          Remaining transfer fee due later:
          ${money(player.fee - player.paymentNow)}.
        </p>

        <button
          class="button secondary target-button"
          type="button"
          data-target="${player.id}"
          aria-pressed="false"
          aria-label="Select ${player.name}"
        >
          Select player
        </button>
      </article>
    `;
  }).join("");

  document.querySelectorAll("[data-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.target;

      // Clicking the selected target removes the signing.
      // Selecting another target replaces the previous target.
      plan.targetId = plan.targetId === id ? null : id;

      renderPlan();
    });
  });
}

/* =========================
   Render squad table
========================= */

function buildSquad() {
  $("squad-list").innerHTML = squad.map((player) => {
    return `
      <tr id="squad-${player.id}">
        <td>
          <div class="player-identity">
            ${avatarMarkup(player)}

            <div>
              <strong>${player.name}</strong>
              <small>${player.position} · Age ${player.age}</small>
            </div>
          </div>
        </td>

        <td data-label="Sale offer">${money(player.offer)}</td>
        <td data-label="Book value">${money(player.bookValue)}</td>
        <td data-label="Wages / year">${money(player.wages)}</td>

        <td>
          <button
            class="sale-button"
            type="button"
            data-sale="${player.id}"
            aria-pressed="false"
            aria-label="Preview sale of ${player.name}"
          >
            Preview sale
          </button>
        </td>
      </tr>
    `;
  }).join("");

  document.querySelectorAll("[data-sale]").forEach((button) => {
    button.addEventListener("click", () => {
      const player = squad.find((item) => {
        return item.id === button.dataset.sale;
      });

      if (plan.sales.includes(player.id)) {
        plan.sales = plan.sales.filter((id) => id !== player.id);
        renderPlan();
      } else {
        previewSale(player);
      }
    });
  });
}

/* =========================
   Update live feedback
========================= */

function renderPlan() {
  const result = calculate();

  document.querySelectorAll("[data-target]").forEach((button) => {
    const selected = button.dataset.target === plan.targetId;

    const player = targets.find((item) => {
      return item.id === button.dataset.target;
    });

    $(`target-${player.id}`).classList.toggle("is-selected", selected);

    $(`selection-${player.id}`).textContent =
      selected ? "✓ Selected" : "Available";

    button.textContent = selected
      ? "Selected · Remove"
      : "Select player";

    button.className =
      `button target-button ${selected ? "primary" : "secondary"}`;

    button.setAttribute("aria-pressed", String(selected));

    button.setAttribute(
      "aria-label",
      `${selected ? "Remove" : "Select"} ${player.name}`
    );
  });

  document.querySelectorAll("[data-sale]").forEach((button) => {
    const selected = plan.sales.includes(button.dataset.sale);

    const player = squad.find((item) => {
      return item.id === button.dataset.sale;
    });

    $(`squad-${player.id}`).classList.toggle("is-selected", selected);

    button.textContent = selected
      ? "Sale added · Undo"
      : "Preview sale";

    button.setAttribute("aria-pressed", String(selected));

    button.setAttribute(
      "aria-label",
      `${selected ? "Undo sale of" : "Preview sale of"} ${player.name}`
    );
  });

  $("cash-value").textContent = money(result.cash);
  $("room-value").textContent = money(result.room);

  $("cash-value").classList.toggle("negative", result.cash < 0);
  $("room-value").classList.toggle("negative", result.room < 0);

  $("cash-status").className =
    `status ${result.cash >= 0 ? "good" : "bad"}`;

  $("cash-status").textContent = result.cash >= 0
    ? "✓ Within budget"
    : `! ${money(-result.cash)} short`;

  $("room-status").className =
    `status ${result.room >= 0 ? "good" : "bad"}`;

  $("room-status").textContent = result.room >= 0
    ? "✓ Within limit"
    : `! ${money(-result.room)} over the limit`;

  $("signing-name").textContent =
    result.target ? result.target.name : "Not selected";

  $("signing-description").textContent = result.target
    ? `${result.target.position} · ${money(result.annualCost)} annual cost`
    : "Choose one transfer target.";

  $("annual-cost").textContent = money(-result.annualCost);
  $("sale-profit").textContent = positiveMoney(result.saleProfit);
  $("wages-saved").textContent = positiveMoney(result.wagesSaved);

  const signingCount = result.target ? 1 : 0;
  const saleCount = result.soldPlayers.length;

  $("plan-summary").textContent =
    `${signingCount} signing${signingCount === 1 ? "" : "s"} · ` +
    `${saleCount} sale${saleCount === 1 ? "" : "s"}`;

  if (!result.target) {
    $("plan-feedback").textContent =
      "Choose one transfer target to complete the board’s signing mission.";
  } else if (result.cash < 0 || result.room < 0) {
    $("plan-feedback").textContent =
      "This plan exceeds a financial limit. Preview a player sale " +
      "or compare another transfer target.";
  } else {
    $("plan-feedback").textContent =
      "All three mission conditions are met. Consider the squad " +
      "players you are giving up before submitting.";
  }

  $("announcement").textContent =
    `Plan updated. Signing: ${result.target?.name || "none"}. ` +
    `Cash: ${money(result.cash)}. Annual room: ${money(result.room)}.`;

  savePlan();
}

/* =========================
   Dialog helpers
========================= */

function closeDialog() {
  dialog.close();

  if (dialogTrigger instanceof HTMLElement) {
    dialogTrigger.focus();
  }
}

function openDialog(title, content, actions) {
  dialogTrigger = document.activeElement;

  $("dialog-title").textContent = title;
  $("dialog-content").innerHTML = content;
  $("dialog-actions").replaceChildren();

  actions.forEach((action) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className =
      `button ${action.primary ? "primary" : "secondary"}`;

    button.textContent = action.label;

    button.addEventListener("click", () => {
      closeDialog();

      if (action.run) {
        action.run();
      }
    });

    $("dialog-actions").appendChild(button);
  });

  dialog.showModal();
}

$("close-dialog").addEventListener("click", closeDialog);

/* =========================
   Preview a sale
========================= */

function previewSale(player) {
  const before = calculate();

  const after = calculate({
    targetId: plan.targetId,
    sales: [...plan.sales, player.id]
  });

  openDialog(
    `Sell ${player.name}?`,
    `
      <p>
        Review the impact before adding this sale.
        You will lose a ${player.position.toLowerCase()} from the squad.
      </p>

      <dl class="dialog-stats">
        <div>
          <dt>Sale receipts</dt>
          <dd>${money(player.offer)}</dd>
        </div>

        <div>
          <dt>Sale profit</dt>
          <dd>${money(player.offer - player.bookValue)}</dd>
        </div>

        <div>
          <dt>Annual wages saved</dt>
          <dd>${money(player.wages)}</dd>
        </div>

        <div>
          <dt>Projected cash</dt>
          <dd>${money(before.cash)} → ${money(after.cash)}</dd>
        </div>

        <div>
          <dt>Annual financial room</dt>
          <dd>${money(before.room)} → ${money(after.room)}</dd>
        </div>
      </dl>

      <p>
        The game does not calculate the sporting impact of losing this player.
      </p>
    `,
    [
      { label: "Keep player" },
      {
        label: "Add sale to plan",
        primary: true,
        run: () => {
          plan.sales.push(player.id);
          renderPlan();
        }
      }
    ]
  );
}

/* =========================
   Reset
========================= */

function resetPlan() {
  plan = {
    targetId: null,
    sales: []
  };

  $("result-screen").hidden = true;
  $("game-screen").hidden = false;

  renderPlan();

  document.querySelector("[data-target]").focus();
  window.scrollTo(0, 0);
}

function confirmReset() {
  openDialog(
    "Start a new plan?",
    "<p>This will clear your selected transfer target and planned player sales.</p>",
    [
      { label: "Keep my plan" },
      {
        label: "Reset plan",
        primary: true,
        run: resetPlan
      }
    ]
  );
}

$("reset-button").addEventListener("click", confirmReset);

/* =========================
   Submit confirmation
========================= */

$("submit-button").addEventListener("click", () => {
  const result = calculate();

  const playerSales = result.soldPlayers.length
    ? result.soldPlayers.map((player) => player.name).join(", ")
    : "No players";

  openDialog(
    "Send your plan to the board?",
    `
      <p>
        Your verdict depends on completing a signing and meeting
        both financial conditions.
      </p>

      <dl class="dialog-stats">
        <div>
          <dt>Sign</dt>
          <dd>${result.target?.name || "No signing"}</dd>
        </div>

        <div>
          <dt>Sell</dt>
          <dd>${playerSales}</dd>
        </div>

        <div>
          <dt>Projected cash</dt>
          <dd>${money(result.cash)}</dd>
        </div>

        <div>
          <dt>Annual financial room</dt>
          <dd>${money(result.room)}</dd>
        </div>
      </dl>

      <p>You can revise your plan after seeing the verdict.</p>
    `,
    [
      { label: "Back to edit" },
      {
        label: "Confirm submission",
        primary: true,
        run: showResults
      }
    ]
  );
});

/* =========================
   Board verdict
========================= */

function showResults() {
  const result = calculate();

  const hasSigning = Boolean(result.target);
  const cashPassed = result.cash >= 0;
  const roomPassed = result.room >= 0;

  const qualified = hasSigning && cashPassed && roomPassed;

  const checks = [
    {
      passed: hasSigning,
      title: "Complete a signing",
      description: hasSigning
        ? `${result.target.name} is included in your plan.`
        : "The board asked for one signing, but no target was selected."
    },
    {
      passed: cashPassed,
      title: "Stay within the cash budget",
      description: cashPassed
        ? `You finish with ${money(result.cash)} projected cash.`
        : `Your plan has a cash shortfall of ${money(-result.cash)}.`
    },
    {
      passed: roomPassed,
      title: "Respect the annual limit",
      description: roomPassed
        ? `You retain ${money(result.room)} of annual financial room.`
        : `You exceed the scenario limit by ${money(-result.room)}.`
    }
  ];

  const explanations = [];

  if (result.target) {
    const target = result.target;

    explanations.push(
      `${target.name} adds ${money(result.annualCost)} in annual costs: ` +
      `${money(target.fee / target.years)} amortisation plus ` +
      `${money(target.wages)} wages. The signing uses ` +
      `${money(result.cashCost)} cash this season.`
    );

    explanations.push(
      `${money(target.fee - target.paymentNow)} of the transfer fee ` +
      "remains payable later. This game does not assess future-season affordability."
    );
  } else {
    explanations.push(
      "You avoided the new transfer costs, but did not complete " +
      "the board’s signing mission."
    );
  }

  if (result.soldPlayers.length) {
    explanations.push(
      `Your sales generate ${money(result.saleReceipts)} in cash receipts, ` +
      `${money(result.saleProfit)} in sale profit and ` +
      `${money(result.wagesSaved)} in annual wage savings.`
    );

    explanations.push(
      "You give up " +
      result.soldPlayers.map((player) => player.name).join(", ") +
      ". Consider the sporting consequences as well as the numbers."
    );
  } else {
    explanations.push(
      "You made no player sales, so no sale profit or wage savings " +
      "offset the new signing."
    );
  }

  if (!roomPassed) {
    explanations.push(
      `Find at least ${money(-result.room)} more annual room by comparing ` +
      "sale profits and wage savings, or choose a different transfer target."
    );
  }

  $("result-screen").innerHTML = `
    <div class="result-banner ${qualified ? "" : "failure"}">
      <p class="eyebrow">
        BOARD VERDICT · ${qualified ? "APPROVED" : "REJECTED"}
      </p>

      <h1 id="result-title" tabindex="-1">
        ${qualified ? "Qualified Manager." : "YOU ARE FIRED!"}
      </h1>

      <p>
        ${
          qualified
            ? "You secured a transfer target and met both financial conditions. " +
              "The board approves your plan."
            : "Your plan missed one or more mission conditions. " +
              "Review the feedback and try another decision."
        }
      </p>
    </div>

    <div class="result-checks">
      ${checks.map((check) => `
        <article class="result-check">
          <span class="status ${check.passed ? "good" : "bad"}">
            ${check.passed ? "✓ Passed" : "! Not met"}
          </span>

          <h2>${check.title}</h2>
          <p>${check.description}</p>
        </article>
      `).join("")}
    </div>

    <section class="result-explanation">
      <p class="eyebrow">WHAT YOUR DECISION CHANGED</p>
      <h2>Here’s why.</h2>

      <ul>
        ${explanations.map((text) => `<li>${text}</li>`).join("")}
      </ul>
    </section>

    <div class="result-actions">
      <button class="button primary" id="revise-button" type="button">
        Revise my plan
      </button>

      <button class="button secondary" id="restart-button" type="button">
        Start again
      </button>

      <a class="button secondary" href="learn.html#transfers">
        Review the lesson
      </a>
    </div>
  `;

  $("game-screen").hidden = true;
  $("result-screen").hidden = false;

  $("revise-button").addEventListener("click", () => {
    $("result-screen").hidden = true;
    $("game-screen").hidden = false;

    $("submit-button").focus();
  });

  $("restart-button").addEventListener("click", confirmReset);

  $("result-title").focus();
  window.scrollTo(0, 0);
}

/* =========================
   Start the page
========================= */

buildTargets();
buildSquad();
setUpImageFallbacks();
renderPlan();