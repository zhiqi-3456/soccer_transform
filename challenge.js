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
   Transfer targets
========================= */

const targets = [
  {
    id: "lucas",
    name: "Lucas Moreno",
    position: "Striker",
    age: 24,
    rating: 86,
    fee: 60,
    years: 5,
    wages: 7,
    paymentNow: 30
  },
  {
    id: "ethan",
    name: "Ethan Brooks",
    position: "Midfielder",
    age: 26,
    rating: 83,
    fee: 40,
    years: 5,
    wages: 5,
    paymentNow: 24
  },
  {
    id: "mateo",
    name: "Mateo Silva",
    position: "Defender",
    age: 23,
    rating: 85,
    fee: 50,
    years: 5,
    wages: 6,
    paymentNow: 28
  }
];

const squad = [
  {
    id: "reed",
    name: "Alex Reed",
    position: "Midfielder",
    age: 27,
    rating: 82,
    offer: 24,
    bookValue: 14,
    wages: 4
  },
  {
    id: "costa",
    name: "Daniel Costa",
    position: "Defender",
    age: 25,
    rating: 79,
    offer: 18,
    bookValue: 10,
    wages: 3
  },
  {
    id: "walker",
    name: "Sam Walker",
    position: "Forward",
    age: 29,
    rating: 81,
    offer: 22,
    bookValue: 12,
    wages: 4
  },
  {
    id: "park",
    name: "Noah Park",
    position: "Winger",
    age: 22,
    rating: 76,
    offer: 12,
    bookValue: 8,
    wages: 2
  },
  {
    id: "bennett",
    name: "Oliver Bennett",
    position: "Defender",
    age: 30,
    rating: 75,
    offer: 10,
    bookValue: 5,
    wages: 2
  }
];

const ACADEMY_RATING = 68;
const REQUIRED_TEAM_RATING = 80;

const STARTING_TEAM_RATING =
  squad.reduce((sum, player) => sum + player.rating, 0) / squad.length;

function formatRating(value) {
  return value.toFixed(1);
}

const STARTING_CASH = 35;
const STARTING_ROOM = 10;
const STORAGE_KEY = "btt-rating-challenge-v2";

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

  // Financial calculations.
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

  const cash =
    STARTING_CASH - cashCost + saleReceipts + wagesSaved;

  const room =
    STARTING_ROOM - annualCost + saleProfit + wagesSaved;

  // Sporting calculations:
  // each sold player is replaced by a 68-rated academy player.
  const lineup = squad.map((player) => {
    const sold = currentPlan.sales.includes(player.id);

    return {
      name: sold ? "Academy replacement" : player.name,
      rating: sold ? ACADEMY_RATING : player.rating
    };
  });

  let replacedPlayer = null;

  // The signing takes the weakest available slot.
  if (target) {
    let weakestIndex = 0;

    for (let index = 1; index < lineup.length; index++) {
      if (lineup[index].rating < lineup[weakestIndex].rating) {
        weakestIndex = index;
      }
    }

    replacedPlayer = { ...lineup[weakestIndex] };

    lineup[weakestIndex] = {
      name: target.name,
      rating: target.rating
    };
  }

  const teamRating =
    lineup.reduce((sum, player) => sum + player.rating, 0) /
    lineup.length;

  return {
    target,
    soldPlayers,
    saleReceipts,
    saleProfit,
    wagesSaved,
    annualCost,
    cashCost,
    cash,
    room,

    lineup,
    replacedPlayer,
    teamRating,
    ratingChange: teamRating - STARTING_TEAM_RATING,

    // Evaluate the actual value, not the rounded display.
    sportingPassed: teamRating >= REQUIRED_TEAM_RATING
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
        <div class="rating-badge">
  <strong>${player.rating}</strong>
  <span>PLAYER RATING</span>
</div>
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

        <td data-label="Rating">
  <span class="squad-rating">${player.rating}</span></td>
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

function updateLiveOverview(result) {
  const panel = document.getElementById("live-overview");

  if (!panel) return;

  const ratingPassed = result.teamRating >= REQUIRED_TEAM_RATING;
  const cashPassed = result.cash >= 0;
  const roomPassed = result.room >= 0;

  document.getElementById("floating-rating").textContent =
    formatRating(result.teamRating);

  document.getElementById("floating-cash").textContent =
    money(result.cash);

  document.getElementById("floating-room").textContent =
    money(result.room);

  document.getElementById("floating-rating-detail").textContent =
    `${ratingPassed ? "Met" : "Below target"} · Min ${formatRating(REQUIRED_TEAM_RATING)}`;

  document.getElementById("floating-cash-detail").textContent =
    cashPassed ? "Within budget" : "Over budget";

  document.getElementById("floating-room-detail").textContent =
    roomPassed ? "Within limit" : "Over limit";

  const statuses = [
    ["floating-rating-card", ratingPassed],
    ["floating-cash-card", cashPassed],
    ["floating-room-card", roomPassed]
  ];

  statuses.forEach(([id, passed]) => {
    const card = document.getElementById(id);

    card.classList.toggle("is-pass", passed);
    card.classList.toggle("is-fail", !passed);
  });

  const summary = document.getElementById("floating-summary");

  if (!result.target) {
    summary.textContent = "Choose a signing to complete your plan.";
  } else {
    const passedCount = [ratingPassed, cashPassed, roomPassed]
      .filter(Boolean).length;

    summary.textContent =
      passedCount === 3
        ? "All 3 checks met. Ready to submit your plan."
        : `${passedCount}/3 checks met. Adjust your signing or player sales.`;
  }
}

function initializeLiveOverview() {
  const panel = document.getElementById("live-overview");
  const toggle = document.getElementById("overview-toggle");
  const content = document.getElementById("overview-content");

  if (!panel || !toggle || !content) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";

    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.textContent = expanded ? "Expand" : "Minimize";

    content.hidden = expanded;
    panel.classList.toggle("is-collapsed", expanded);
  });

  updateLiveOverview(calculate());
}

/* Works whether this script loads before or after the HTML. */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeLiveOverview);
} else {
  initializeLiveOverview();
}

/* =========================
   Update live feedback
========================= */

function renderPlan() {
  const result = calculate();

  updateLiveOverview(result);
  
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

  // Update team strength.
$("team-rating-value").textContent =
  formatRating(result.teamRating);

const change = result.ratingChange;

$("team-rating-change").textContent =
  Math.abs(change) < 0.001
    ? "No change"
    : `${change > 0 ? "+" : ""}${formatRating(change)} from the starting squad`;

$("team-rating-status").className =
  `status ${result.sportingPassed ? "good" : "bad"}`;

$("team-rating-status").textContent =
  result.sportingPassed
    ? "✓ Team target met"
    : "! Below team target";

$("team-feedback").textContent =
  result.sportingPassed
    ? "Your projected lineup meets the board’s strength target."
    : `You need ${formatRating(
        REQUIRED_TEAM_RATING - result.teamRating
      )} more rating points. Reconsider who you sell or who you sign.`;

// Combined financial and sporting feedback.
if (!result.target) {
  $("plan-feedback").textContent =
    "Choose a transfer target, then balance the financial and sporting impact.";
} else if (result.cash < 0 || result.room < 0) {
  $("plan-feedback").textContent =
    "Your plan exceeds a financial limit. A sale may help, " +
    "but check what it does to team strength.";
} else if (!result.sportingPassed) {
  $("plan-feedback").textContent =
    "The finances work, but the team is below 80.0. " +
    "You may have sold too much quality.";
} else {
  $("plan-feedback").textContent =
    "All four conditions are met: a signing, affordable cash payments, " +
    "annual financial room and sufficient team strength.";
  }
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
        <p>
      The board will assess your signing, cash budget,
      annual financial room and projected team strength.
</p>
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

        <div>
          <dt>Projected team rating</dt>
          <dd>${formatRating(result.teamRating)} / minimum 80.0</dd>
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
  const sportingPassed = result.sportingPassed;

  const qualified =
    hasSigning &&
    cashPassed &&
    roomPassed &&
    sportingPassed;

  const checks = [
    {
      passed: hasSigning,
      title: "Complete a signing",
      description: hasSigning
        ? `${result.target.name} joins your projected lineup.`
        : "You did not select a transfer target."
    },
    {
      passed: cashPassed,
      title: "Protect the cash budget",
      description: cashPassed
        ? `Projected cash remaining: ${money(result.cash)}.`
        : `Cash shortfall: ${money(-result.cash)}.`
    },
    {
      passed: roomPassed,
      title: "Respect the annual limit",
      description: roomPassed
        ? `Annual financial room: ${money(result.room)}.`
        : `Your plan is ${money(-result.room)} over the limit.`
    },
    {
      passed: sportingPassed,
      title: "Build a competitive team",
      description:
        `Projected rating: ${formatRating(result.teamRating)}. ` +
        `The board requires ${formatRating(REQUIRED_TEAM_RATING)}.`
    }
  ];

  const explanations = [];

  if (result.target) {
    explanations.push(
      `${result.target.name} has a player rating of ` +
      `${result.target.rating}, costs ${money(result.annualCost)} ` +
      `per year in this model and uses ${money(result.cashCost)} ` +
      "cash this season."
    );

    explanations.push(
      `The signing takes the slot occupied by ` +
      `${result.replacedPlayer.name} ` +
      `(${result.replacedPlayer.rating} rating) in the updated lineup.`
    );
  } else {
    explanations.push(
      "You avoided a new signing’s costs, but did not complete " +
      "the board’s transfer objective."
    );
  }

  if (result.soldPlayers.length) {
    explanations.push(
      `You sold ${result.soldPlayers.map(player => {
        return `${player.name} (${player.rating} rating)`;
      }).join(", ")}. Sales generate ${money(result.saleReceipts)} ` +
      `in receipts, ${money(result.saleProfit)} in profit and ` +
      `${money(result.wagesSaved)} in annual wage savings.`
    );

    explanations.push(
      "Each sale creates a 68-rated academy replacement. " +
      "One new signing can replace only one slot, so selling " +
      "several players may leave the team weaker."
    );
  }

  if (!roomPassed) {
    explanations.push(
      `Find at least ${money(-result.room)} more annual financial room. ` +
      "Compare each player’s sale profit and wages saved."
    );
  }

  if (!sportingPassed) {
    explanations.push(
      `The team finishes ${formatRating(
        REQUIRED_TEAM_RATING - result.teamRating
      )} points below the required rating. Keep more existing quality, ` +
      "sell a different player or select a stronger target."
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
            ? "You balanced the books and built a team strong enough " +
              "to meet the board’s expectations."
            : "Your plan failed one or more financial or sporting conditions. " +
              "Review the feedback and revise your decision."
        }
      </p>
    </div>

    <div class="result-checks">
      ${checks.map(check => `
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
      <p class="eyebrow">YOUR PROJECTED LINEUP</p>
      <h2>
        Team rating: ${formatRating(result.teamRating)}
      </h2>

      <div class="lineup-list">
        ${result.lineup.map(player => `
          <div>
            <span>${player.name}</span>
            <strong>${player.rating}</strong>
          </div>
        `).join("")}
      </div>
    </section>

    <section class="result-explanation">
      <p class="eyebrow">THE TRADE-OFFS BEHIND YOUR PLAN</p>
      <h2>Here’s why.</h2>

      <ul>
        ${explanations.map(text => `<li>${text}</li>`).join("")}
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