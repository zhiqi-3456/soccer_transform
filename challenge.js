/* =========================
   Player portraits
========================= */

const PLAYER_PORTRAITS = {
  lucas: "./images/player-portraits/lucas-moreno.png",
  ethan: "./images/player-portraits/ethan-brooks.png",
  mateo: "./images/player-portraits/mateo-silva.png",
  james: "./images/player-portraits/james-carter.png",
  leo: "./images/player-portraits/leo-martins.png",
  ryan: "./images/player-portraits/ryan-shaw.png",

  reed: "./images/player-portraits/alex-reed.png",
  costa: "./images/player-portraits/daniel-costa.png",
  walker: "./images/player-portraits/sam-walker.png",
  park: "./images/player-portraits/noah-park.png",
  bennett: "./images/player-portraits/oliver-bennett.png",
  hughes: "./images/player-portraits/ben-hughes.png",
  evans: "./images/player-portraits/max-evans.png",
  cole: "./images/player-portraits/jamie-cole.png"
};
/* =========================
   Six transfer targets
   All financial figures are GBP millions.
========================= */

const targets = [
  {
    id: "lucas",
    name: "Lucas Moreno",
    position: "Striker",
    age: 27,
    rating: 88,
    fee: 75,
    years: 5,
    wages: 9,
    paymentNow: 40,
    profile: "Prime-age star",
    scouting:
      "Elite immediate quality, with a premium transfer fee and a major wage commitment."
  },
  {
    id: "ethan",
    name: "Ethan Brooks",
    position: "Midfielder",
    age: 34,
    rating: 85,
    fee: 14,
    years: 2,
    wages: 8,
    paymentNow: 14,
    profile: "Experienced playmaker",
    scouting:
      "A low transfer fee buys proven quality, but high wages and a short contract make his annual cost substantial."
  },
  {
    id: "mateo",
    name: "Mateo Silva",
    position: "Defender",
    age: 20,
    rating: 79,
    fee: 42,
    years: 5,
    wages: 3,
    paymentNow: 25,
    profile: "High-potential defender",
    scouting:
      "His price reflects expected future development. Current ability is modest for the fee; growth is not simulated in this challenge."
  },
  {
    id: "james",
    name: "James Carter",
    position: "Forward",
    age: 26,
    rating: 82,
    fee: 28,
    years: 4,
    wages: 4,
    paymentNow: 18,
    profile: "Reliable first-team option",
    scouting:
      "A balanced signing with useful immediate quality, a moderate fee and manageable wages."
  },
  {
    id: "leo",
    name: "Leo Martins",
    position: "Midfielder",
    age: 18,
    rating: 76,
    fee: 32,
    years: 5,
    wages: 2,
    paymentNow: 20,
    profile: "Expensive prospect",
    scouting:
      "Low wages, but a sizeable fee for an unproven player. You pay for potential that does not increase his rating this season."
  },
  {
    id: "ryan",
    name: "Ryan Shaw",
    position: "Defender",
    age: 33,
    rating: 83,
    fee: 9,
    years: 2,
    wages: 5,
    paymentNow: 9,
    profile: "Veteran defender",
    scouting:
      "Affordable immediate reinforcement. His wages and two-year contract mean the low fee is only part of the cost."
  }
];

const squad = [
  {
    id: "reed",
    name: "Alex Reed",
    position: "Midfielder",
    age: 27,
    rating: 82,
    offer: 28,
    bookValue: 16,
    wages: 4
  },
  {
    id: "costa",
    name: "Daniel Costa",
    position: "Defender",
    age: 22,
    rating: 79,
    offer: 32,
    bookValue: 20,
    wages: 3
  },
  {
    id: "walker",
    name: "Sam Walker",
    position: "Forward",
    age: 34,
    rating: 84,
    offer: 10,
    bookValue: 3,
    wages: 7
  },
  {
    id: "park",
    name: "Noah Park",
    position: "Winger",
    age: 20,
    rating: 76,
    offer: 24,
    bookValue: 8,
    wages: 2
  },
  {
    id: "bennett",
    name: "Oliver Bennett",
    position: "Defender",
    age: 33,
    rating: 81,
    offer: 7,
    bookValue: 2,
    wages: 5
  },
  {
    id: "hughes",
    name: "Ben Hughes",
    position: "Defender",
    age: 24,
    rating: 77,
    offer: 18,
    bookValue: 14,
    wages: 2
  },
  {
    id: "evans",
    name: "Max Evans",
    position: "Midfielder",
    age: 19,
    rating: 74,
    offer: 20,
    bookValue: 5,
    wages: 1
  },
  {
    id: "cole",
    name: "Jamie Cole",
    position: "Forward",
    age: 30,
    rating: 72,
    offer: 4,
    bookValue: 3,
    wages: 2
  }
];

/* =========================
   Game settings
========================= */

const STARTING_CASH = 35;
const STARTING_ROOM = 10;
const REQUIRED_TEAM_RATING = 82;
const MINIMUM_SQUAD_SIZE = 5;

const STORAGE_KEY = "btt-multiple-signings-v4";

const $ = (id) => document.getElementById(id);

const sum = (players, getValue) =>
  players.reduce((total, player) => total + getValue(player), 0);

const STARTING_TEAM_RATING = sum(
  [...squad].sort((a, b) => b.rating - a.rating).slice(0, 5),
  (player) => player.rating
) / 5;

let plan = loadPlan();
let dialogTrigger = null;

function money(value) {
  const amount = Number(Math.abs(value).toFixed(2));
  return `${value < 0 ? "−" : ""}£${amount}m`;
}

function positiveMoney(value) {
  return value > 0 ? `+${money(value)}` : money(value);
}

function formatRating(value) {
  return value.toFixed(1);
}

function setText(id, text) {
  const element = $(id);
  if (element) element.textContent = text;
}

/* =========================
   Save and restore
========================= */

function loadPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

    function validIds(ids, players) {
      if (!Array.isArray(ids)) return [];

      return [
        ...new Set(
          ids.filter((id) => players.some((player) => player.id === id))
        )
      ];
    }

    return {
      signings: validIds(saved.signings, targets),
      sales: validIds(saved.sales, squad)
    };
  } catch {
    return { signings: [], sales: [] };
  }
}

function savePlan() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));

    setText("save-note", "Your plan is saved in this browser.");
  } catch {
    setText(
      "save-note",
      "Browser saving is unavailable. Your plan will last for this visit."
    );
  }
}

/* =========================
   Financial and sporting calculations
========================= */

function calculate(currentPlan = plan) {
  const signings = targets.filter((player) =>
    currentPlan.signings.includes(player.id)
  );

  const soldPlayers = squad.filter((player) =>
    currentPlan.sales.includes(player.id)
  );

  const retainedPlayers = squad.filter((player) =>
    !currentPlan.sales.includes(player.id)
  );

  const saleReceipts = sum(soldPlayers, (player) => player.offer);

  const saleProfit = sum(
    soldPlayers,
    (player) => player.offer - player.bookValue
  );

  const wagesSaved = sum(soldPlayers, (player) => player.wages);

  const annualCost = sum(
    signings,
    (player) => player.fee / player.years + player.wages
  );

  const cashCost = sum(
    signings,
    (player) => player.paymentNow + player.wages
  );

  const futurePayments = sum(
    signings,
    (player) => player.fee - player.paymentNow
  );

  const cash =
    STARTING_CASH - cashCost + saleReceipts + wagesSaved;

  const room =
    STARTING_ROOM - annualCost + saleProfit + wagesSaved;

  const remaining = [...retainedPlayers, ...signings];

  // The five highest ratings determine the team rating.
  const lineup = [...remaining]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  // Divide by five even if fewer players remain.
  // Empty slots therefore contribute zero.
  const teamRating = sum(lineup, (player) => player.rating) / 5;

  const positionGroups = {
    Forward: ["Forward", "Striker", "Winger"],
    Midfielder: ["Midfielder"],
    Defender: ["Defender"]
  };

  const missingPositions = Object.entries(positionGroups)
    .filter(([, positions]) =>
      !remaining.some((player) => positions.includes(player.position))
    )
    .map(([group]) => group);

  const squadPassed =
    remaining.length >= MINIMUM_SQUAD_SIZE &&
    missingPositions.length === 0;

  const sportingPassed = teamRating >= REQUIRED_TEAM_RATING;

  const qualified =
    signings.length > 0 &&
    cash >= 0 &&
    room >= 0 &&
    sportingPassed &&
    squadPassed;

  return {
    signings,
    soldPlayers,
    remaining,
    lineup,
    saleReceipts,
    saleProfit,
    wagesSaved,
    annualCost,
    cashCost,
    futurePayments,
    cash,
    room,
    teamRating,
    ratingChange: teamRating - STARTING_TEAM_RATING,
    missingPositions,
    squadPassed,
    sportingPassed,
    qualified
  };
}

function squadMessage(result) {
  const messages = [`${result.remaining.length} players in your squad.`];

  if (result.remaining.length < MINIMUM_SQUAD_SIZE) {
    messages.push("Keep at least five players.");
  }

  if (result.missingPositions.length) {
    messages.push(`Missing: ${result.missingPositions.join(", ")}.`);
  } else {
    messages.push("Forward, midfield and defence covered.");
  }

  return messages.join(" ");
}

function getChecks(result) {
  return [
    {
      passed: result.signings.length > 0,
      title: "Complete a signing",
      description: `${result.signings.length} players selected.`
    },
    {
      passed: result.cash >= 0,
      title: "Protect the cash budget",
      description: `${money(result.cash)} cash remaining.`
    },
    {
      passed: result.room >= 0,
      title: "Respect the annual limit",
      description: `${money(result.room)} annual financial room.`
    },
    {
      passed: result.sportingPassed,
      title: "Build a competitive team",
      description:
        `${formatRating(result.teamRating)} rating. ` +
        `Minimum: ${formatRating(REQUIRED_TEAM_RATING)}.`
    },
    {
      passed: result.squadPassed,
      title: "Keep a balanced squad",
      description: squadMessage(result)
    }
  ];
}

/* =========================
   Player portraits
========================= */

function avatarMarkup(player, large = false) {
  const initials = player.name
    .split(" ")
    .map((part) => part[0])
    .join("");

  const portrait =
    player.id === "lucas" && large
      ? "./images/player-portraits/lucas-moreno-large.png"
      : PLAYER_PORTRAITS[player.id];

  return `
    <div class="avatar-wrap ${large ? "target-avatar" : ""}">
      ${
        portrait
          ? `<img
              src="${portrait}"
              alt=""
              width="${large ? 90 : 48}"
              height="${large ? 90 : 48}"
            >`
          : ""
      }

      <span
        class="avatar-fallback"
        aria-hidden="true"
        ${portrait ? "hidden" : ""}
      >
        ${initials}
      </span>
    </div>
  `;
}

function setUpImageFallbacks() {
  document.querySelectorAll(".avatar-wrap img").forEach((image) => {
    function showFallback() {
      image.hidden = true;
      image.nextElementSibling.hidden = false;
    }

    image.addEventListener("error", showFallback);

    if (image.complete && image.naturalWidth === 0) {
      showFallback();
    }
  });
}

/* =========================
   Target cards
========================= */

function buildTargets() {
  $("target-list").innerHTML = targets.map((player) => {
    const annualCost = player.fee / player.years + player.wages;
    const cashCost = player.paymentNow + player.wages;

    return `
      <article class="target-card" id="target-${player.id}">
        <div class="target-topline">
          <span class="position-tag">${player.position}</span>
          <span class="selection-label" id="selection-${player.id}">
            Available
          </span>
        </div>

        ${avatarMarkup(player, true)}

        <h3>${player.name}</h3>

        <div class="rating-badge">
          <strong>${player.rating}</strong>
          <span>PLAYER RATING</span>
        </div>

        <p class="target-subtitle">
          ${player.position} · Age ${player.age}
        </p>

        <button type="button" class="target-detail-button" data-player-details="${player.id}" aria-label="View details for ${player.name}">Details</button>
        <div class="player-profile">
  <span class="profile-tag">${player.profile}</span>
  <p>${player.scouting}</p>
</div>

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
          aria-label="Add signing: ${player.name}"
        >
          Add signing
        </button>
      </article>
    `;
  }).join("");

  document.querySelectorAll("[data-player-details]").forEach(button => {
    button.addEventListener("click", () => {
      const player = targets.find(p => p.id === button.dataset.playerDetails);
      const selected = plan.signings.includes(player.id);
      openDialog(player.name, `
        <p>${player.position} · Age ${player.age} · Rating ${player.rating}</p>
        <p><strong>${player.profile || "Transfer target"}</strong></p>
        <p>${player.scouting || ""}</p>
        <dl class="dialog-stats">
          <div><dt>Transfer fee</dt><dd>${money(player.fee)}</dd></div>
          <div><dt>Contract</dt><dd>${player.years} years</dd></div>
          <div><dt>Annual wages</dt><dd>${money(player.wages)}</dd></div>
          <div><dt>Fee paid this season</dt><dd>${money(player.paymentNow)}</dd></div>
          <div><dt>Total cash this season</dt><dd>${money(player.paymentNow + player.wages)}</dd></div>
          <div><dt>Total annual cost</dt><dd>${money(player.fee / player.years + player.wages)}</dd></div>
          <div><dt>Transfer fee due later</dt><dd>${money(player.fee - player.paymentNow)}</dd></div>
        </dl>`, [
          {label:"Back to players"},
          {label:selected ? "Remove signing" : "Add signing",primary:true,run:()=>{
            plan.signings = plan.signings.includes(player.id)
              ? plan.signings.filter(id=>id!==player.id) : [...plan.signings,player.id];
            renderPlan();
          }}
        ]);
    });
  });

  document.querySelectorAll("[data-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.target;

      plan.signings = plan.signings.includes(id)
        ? plan.signings.filter((selectedId) => selectedId !== id)
        : [...plan.signings, id];

      renderPlan();
    });
  });
}

/* =========================
   Current squad table
========================= */

function buildSquad() {
  $("squad-list").innerHTML = squad.map((player) => `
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
        <span class="squad-rating">${player.rating}</span>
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
  `).join("");

  document.querySelectorAll("[data-sale]").forEach((button) => {
    button.addEventListener("click", () => {
      const player = squad.find(
        (item) => item.id === button.dataset.sale
      );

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
   Floating overview
========================= */

function updateLiveOverview(result) {
  if (!$("live-overview")) return;

  setText("floating-rating", formatRating(result.teamRating));
  setText("floating-cash", money(result.cash));
  setText("floating-room", money(result.room));

  setText(
    "floating-rating-detail",
    `${result.sportingPassed ? "Met" : "Below target"} · ` +
    `Min ${formatRating(REQUIRED_TEAM_RATING)}`
  );

  setText(
    "floating-cash-detail",
    result.cash >= 0 ? "Within budget" : "Over budget"
  );

  setText(
    "floating-room-detail",
    result.room >= 0 ? "Within limit" : "Over limit"
  );

  [
    ["floating-rating-card", result.sportingPassed],
    ["floating-cash-card", result.cash >= 0],
    ["floating-room-card", result.room >= 0]
  ].forEach(([id, passed]) => {
    const card = $(id);
    if (!card) return;

    card.classList.toggle("is-pass", passed);
    card.classList.toggle("is-fail", !passed);
  });

  const passedCount = getChecks(result)
    .filter((check) => check.passed).length;

  setText(
    "floating-summary",
    `${passedCount}/5 checks met · ` +
    `${result.signings.length} signings · ` +
    `${result.soldPlayers.length} sales. ` +
    (
      result.qualified
        ? "Ready to submit."
        : !result.squadPassed
          ? squadMessage(result)
          : "Review your plan before submitting."
    )
  );
}

function initializeLiveOverview() {
  const toggle = $("overview-toggle");
  const content = $("overview-content");
  const panel = $("live-overview");

  if (!toggle || !content || !panel) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";

    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.textContent = expanded ? "Expand" : "Minimize";
    content.hidden = expanded;
    panel.classList.toggle("is-collapsed", expanded);
  });
}

/* =========================
   Update the page
========================= */

function renderPlan() {
  const result = calculate();

  document.querySelectorAll("[data-target]").forEach((button) => {
    const id = button.dataset.target;
    const player = targets.find((item) => item.id === id);
    const selected = plan.signings.includes(id);

    $(`target-${id}`).classList.toggle("is-selected", selected);

    setText(
      `selection-${id}`,
      selected ? "✓ Added to plan" : "Available"
    );

    button.textContent = selected ? "Remove signing" : "Add signing";

    button.className =
      `button target-button ${selected ? "primary" : "secondary"}`;

    button.setAttribute("aria-pressed", String(selected));

    button.setAttribute(
      "aria-label",
      `${selected ? "Remove signing" : "Add signing"}: ${player.name}`
    );
  });

  document.querySelectorAll("[data-sale]").forEach((button) => {
    const id = button.dataset.sale;
    const player = squad.find((item) => item.id === id);
    const selected = plan.sales.includes(id);

    $(`squad-${id}`).classList.toggle("is-selected", selected);

    button.textContent = selected ? "Sale added · Undo" : "Preview sale";

    button.setAttribute("aria-pressed", String(selected));

    button.setAttribute(
      "aria-label",
      `${selected ? "Undo sale of" : "Preview sale of"} ${player.name}`
    );
  });

  setText("cash-value", money(result.cash));
  setText("room-value", money(result.room));

  $("cash-value").classList.toggle("negative", result.cash < 0);
  $("room-value").classList.toggle("negative", result.room < 0);

  $("cash-status").className =
    `status ${result.cash >= 0 ? "good" : "bad"}`;

  setText(
    "cash-status",
    result.cash >= 0
      ? "✓ Within budget"
      : `! ${money(-result.cash)} short`
  );

  $("room-status").className =
    `status ${result.room >= 0 ? "good" : "bad"}`;

  setText(
    "room-status",
    result.room >= 0
      ? "✓ Within limit"
      : `! ${money(-result.room)} over the limit`
  );

  setText(
    "signing-name",
    result.signings.length
      ? result.signings.map((player) => player.name).join(", ")
      : "Not selected"
  );

  setText(
    "signing-description",
    result.signings.length
      ? `${result.signings.length} signings · ` +
        `${money(result.annualCost)} combined annual cost`
      : "Choose one or more transfer targets."
  );

  setText("annual-cost", money(-result.annualCost));
  setText("sale-profit", positiveMoney(result.saleProfit));
  setText("wages-saved", positiveMoney(result.wagesSaved));

  setText(
    "plan-summary",
    `${result.signings.length} signings · ${result.soldPlayers.length} sales`
  );

  setText("starting-rating", formatRating(STARTING_TEAM_RATING));
  setText("team-rating-value", formatRating(result.teamRating));

  setText(
    "team-rating-change",
    Math.abs(result.ratingChange) < 0.001
      ? "No change"
      : `${result.ratingChange > 0 ? "+" : ""}` +
        `${formatRating(result.ratingChange)} from your starting team`
  );

  $("team-rating-status").className =
    `status ${result.sportingPassed ? "good" : "bad"}`;

  setText(
    "team-rating-status",
    result.sportingPassed ? "✓ Team target met" : "! Below team target"
  );

  setText(
    "team-feedback",
    result.sportingPassed
      ? "Your best-five rating meets the board’s target."
      : `Improve your best-five average by ` +
        `${formatRating(REQUIRED_TEAM_RATING - result.teamRating)} points.`
  );

  setText("squad-health", squadMessage(result));

  const failedChecks = getChecks(result)
    .filter((check) => !check.passed);

  setText(
    "plan-feedback",
    result.qualified
      ? "All five conditions are met. Your plan is ready for the board."
      : `Still to resolve: ${failedChecks.map((check) => check.title).join("; ")}.`
  );

  updateLiveOverview(result);

  setText(
    "announcement",
    `Plan updated. ${result.signings.length} signings. ` +
    `Cash ${money(result.cash)}. Annual room ${money(result.room)}. ` +
    `Team rating ${formatRating(result.teamRating)}. ` +
    squadMessage(result)
  );

  savePlan();
}

/* =========================
   Dialog helpers
========================= */

function closeDialog() {
  $("decision-dialog").close();

  if (dialogTrigger instanceof HTMLElement) {
    dialogTrigger.focus();
  }
}

function openDialog(title, content, actions) {
  dialogTrigger = document.activeElement;

  setText("dialog-title", title);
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
      if (action.run) action.run();
    });

    $("dialog-actions").appendChild(button);
  });

  $("decision-dialog").showModal();
}

/* =========================
   Sale preview
========================= */

function previewSale(player) {
  const before = calculate();

  const after = calculate({
    signings: [...plan.signings],
    sales: [...plan.sales, player.id]
  });

  openDialog(
    `Sell ${player.name}?`,
    `
      <p>
        Review the financial and sporting impact before adding this sale.
        You can undo it before submitting.
      </p>

      <dl class="dialog-stats">
        <div>
          <dt>Player rating</dt>
          <dd>${player.rating}</dd>
        </div>

        <div>
          <dt>Sale receipts</dt>
          <dd>${money(player.offer)}</dd>
        </div>

        <div>
          <dt>Remaining book value</dt><dd>${money(player.bookValue)}</dd></div><div><dt>Sale profit</dt>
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

        <div>
          <dt>Team rating</dt>
          <dd>
            ${formatRating(before.teamRating)} →
            ${formatRating(after.teamRating)}
          </dd>
        </div>

        <div>
          <dt>Squad size</dt>
          <dd>${before.remaining.length} → ${after.remaining.length}</dd>
        </div>
      </dl>

      <p class="status ${after.squadPassed ? "good" : "bad"}">
        ${squadMessage(after)}
      </p>
    `,
    [
      { label: "Keep player" },
      {
        label: "Add sale to plan",
        primary: true,
        run: () => {
          if (!plan.sales.includes(player.id)) {
            plan.sales.push(player.id);
          }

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
  plan = { signings: [], sales: [] };

  $("result-screen").hidden = true;
  $("game-screen").hidden = false;

  if ($("live-overview")) $("live-overview").hidden = false;

  renderPlan();

  document.querySelector("[data-target]").focus();
  window.scrollTo(0, 0);
}

function confirmReset() {
  openDialog(
    "Start a new plan?",
    "<p>This will clear all your planned signings and player sales.</p>",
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

/* =========================
   Submit
========================= */

function confirmSubmission() {
  const result = calculate();

  const signingNames = result.signings
    .map((player) => player.name)
    .join(", ") || "No signings";

  const saleNames = result.soldPlayers
    .map((player) => player.name)
    .join(", ") || "No sales";

  openDialog(
    "Send your plan to the board?",
    `
      <p>
        The board will review all signings, finances,
        team strength and squad coverage.
      </p>

      <dl class="dialog-stats">
        <div>
          <dt>Sign</dt>
          <dd>${signingNames}</dd>
        </div>

        <div>
          <dt>Sell</dt>
          <dd>${saleNames}</dd>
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
          <dd>
            ${formatRating(result.teamRating)} /
            minimum ${formatRating(REQUIRED_TEAM_RATING)}
          </dd>
        </div>

        <div>
          <dt>Squad size</dt>
          <dd>${result.remaining.length} players</dd>
        </div>
      </dl>

      <p>${squadMessage(result)}</p>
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
}

/* =========================
   Results
========================= */

function showResults() {
  const result = calculate();
  const checks = getChecks(result);
  const advice = [];

  if (!result.signings.length) {
    advice.push("Select at least one signing to meet the transfer objective.");
  }

  if (result.cash < 0) {
    advice.push(
      `Recover ${money(-result.cash)} in cash. ` +
      "Remove a signing or compare sale receipts and wage savings."
    );
  }

  if (result.room < 0) {
    advice.push(
      `Recover ${money(-result.room)} in annual financial room. ` +
      "Compare signing costs against sale profits and wage savings."
    );
  }

  if (!result.sportingPassed) {
    advice.push(
      "Keep more of your strongest players or sign higher-rated replacements. " +
      "Selling a starter can reduce your best-five average."
    );
  }

  if (!result.squadPassed) {
    advice.push(
      "Undo sales or add signings to retain at least five players, " +
      "including a forward, midfielder and defender."
    );
  }

  $("result-screen").innerHTML = `
    <div class="result-banner ${result.qualified ? "" : "failure"}">
      <p class="eyebrow">
        BOARD VERDICT · ${result.qualified ? "APPROVED" : "REJECTED"}
      </p>

      <h1 id="result-title" tabindex="-1">
        ${result.qualified ? "Qualified Manager." : "YOU ARE FIRED!"}
      </h1>

      <p>
        ${
          result.qualified
            ? "You funded your signings and retained a competitive, balanced squad."
            : "Your plan failed one or more conditions. Review the feedback and try again."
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
      <p class="eyebrow">YOUR BEST FIVE · RATING SUMMARY</p>
      <h2>Team rating: ${formatRating(result.teamRating)}</h2>

      <div class="lineup-list">
        ${result.lineup.map((player) => `
          <div>
            <span>${player.name} · ${player.position}</span>
            <strong>${player.rating}</strong>
          </div>
        `).join("")}
      </div>

      <p>
        This score uses your five highest-rated players.
        Position coverage is checked across your full remaining squad.
        Empty slots count as zero.
      </p>
    </section>

    <section class="result-explanation">
      <p class="eyebrow">THE TRADE-OFFS</p>
      <h2>Your transfer business</h2>

      <p>
        <strong>Signed:</strong>
        ${result.signings.map((player) => player.name).join(", ") || "Nobody"}.
      </p>

      <p>
        <strong>Sold:</strong>
        ${result.soldPlayers.map((player) => player.name).join(", ") || "Nobody"}.
      </p>

      <ul>
        <li>
          Combined signing costs:
          ${money(result.cashCost)} cash this season and
          ${money(result.annualCost)} annual cost.
        </li>

        <li>
          Sales generate ${money(result.saleReceipts)} in receipts,
          ${money(result.saleProfit)} in accounting profit and
          ${money(result.wagesSaved)} in wage savings.
        </li>

        <li>
          Transfer instalments due in future seasons:
          ${money(result.futurePayments)}.
          Passing this season does not guarantee future affordability.
        </li>

        ${advice.map((text) => `<li>${text}</li>`).join("")}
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

  if ($("live-overview")) $("live-overview").hidden = true;

  $("revise-button").addEventListener("click", () => {
    $("result-screen").hidden = true;
    $("game-screen").hidden = false;

    if ($("live-overview")) $("live-overview").hidden = false;

    $("submit-button").focus();
  });

  $("restart-button").addEventListener("click", confirmReset);

  $("result-title").focus();
  window.scrollTo(0, 0);
}

/* =========================
   Initialize
========================= */

function initializeChallenge() {
  buildTargets();
  buildSquad();
  setUpImageFallbacks();
  initializeLiveOverview();

  $("close-dialog").addEventListener("click", closeDialog);
  $("reset-button").addEventListener("click", confirmReset);
  $("submit-button").addEventListener("click", confirmSubmission);

  renderPlan();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeChallenge);
} else {
  initializeChallenge();
}

/* =========================
   Manager profile
========================= */

(() => {
  const PROFILE_KEY = "btt-manager-profile-v1";
  const DEFAULT_PHOTO = "./images/manager.png";
  const DEFAULT_NAME = "Northbridge Manager";

  // Reject very large source files before decoding.
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  // Keep the saved image small enough for browser storage.
  const PHOTO_SIZE = 400;

  function initializeManagerProfile() {
    const dialog = document.getElementById("manager-dialog");
    const form = document.getElementById("manager-profile-form");

    const displayPhoto = document.getElementById("manager-photo");
    const displayName = document.getElementById("manager-display-name");

    const preview = document.getElementById("manager-preview-image");
    const nameInput = document.getElementById("manager-name-input");

    const cameraInput = document.getElementById("manager-camera-input");
    const uploadInput = document.getElementById("manager-upload-input");

    const cameraButton = document.getElementById("take-manager-photo");
    const uploadButton = document.getElementById("upload-manager-photo");

    const saveButton = document.getElementById("save-manager-button");
    const defaultButton = document.getElementById("default-manager-button");
    const cancelButton = document.getElementById("cancel-manager-button");
    const editButton = document.getElementById("edit-manager-button");

    const message = document.getElementById("manager-profile-message");

    const requiredElements = [
      dialog,
      form,
      displayPhoto,
      displayName,
      preview,
      nameInput,
      cameraInput,
      uploadInput,
      cameraButton,
      uploadButton,
      saveButton,
      defaultButton,
      cancelButton,
      editButton,
      message
    ];

    if (requiredElements.some((element) => !element)) {
      console.warn("Manager profile: required HTML elements are missing.");
      return;
    }

    let profile = readProfile();
    let draftPhoto = null;
    let imageRequest = 0;
    let processingImage = false;

    function readProfile() {
      try {
        const stored = JSON.parse(localStorage.getItem(PROFILE_KEY));

        if (
          !stored ||
          typeof stored.name !== "string" ||
          !stored.name.trim()
        ) {
          return null;
        }

        const validPhoto =
          typeof stored.photo === "string" &&
          stored.photo.startsWith("data:image/jpeg;base64,") &&
          stored.photo.length < 1500000;

        return {
          name: stored.name.trim().slice(0, 30),
          photo: validPhoto ? stored.photo : null
        };
      } catch {
        return null;
      }
    }

    function applyProfile() {
      displayName.textContent = profile?.name || DEFAULT_NAME;
      displayPhoto.src = profile?.photo || DEFAULT_PHOTO;
    }

    function setBusy(busy) {
      processingImage = busy;

      saveButton.disabled = busy;
      cameraButton.disabled = busy;
      uploadButton.disabled = busy;

      saveButton.textContent = busy
        ? "Preparing photo…"
        : "Start managing";
    }

    function openProfile() {
      // Invalidate any unfinished processing from an earlier opening.
      imageRequest += 1;
      setBusy(false);

      draftPhoto = profile?.photo || null;

      preview.src = draftPhoto || DEFAULT_PHOTO;
      nameInput.value =
        profile && profile.name !== DEFAULT_NAME ? profile.name : "";

      cameraInput.value = "";
      uploadInput.value = "";

      nameInput.setCustomValidity("");
      message.textContent = "";

      if (!dialog.open) dialog.showModal();

      nameInput.focus();
    }

    function closeProfile() {
      imageRequest += 1;
      setBusy(false);

      dialog.close();
      editButton.focus();
    }

    /*
      Save only the resized JPEG and name.
      If storage fails, retain the profile for this visit
      and explain that it will not be remembered.
    */
    function commitProfile(nextProfile) {
      profile = nextProfile;
      applyProfile();

      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        closeProfile();
      } catch {
        // Avoid silently restoring an older photo next time.
        try {
          localStorage.removeItem(PROFILE_KEY);
        } catch {
          // Some browser modes also block removal.
        }

        message.textContent =
          "Your profile is active for this visit, but this browser " +
          "could not save it. Select Not now to continue.";
      }
    }

    /*
      Decode the selected file, crop the centre square,
      and produce a 400 × 400 JPEG.
    */
    function preparePhoto(file) {
      return new Promise((resolve, reject) => {
        const objectURL = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = PHOTO_SIZE;
            canvas.height = PHOTO_SIZE;

            const context = canvas.getContext("2d");

            if (!context || !image.naturalWidth || !image.naturalHeight) {
              throw new Error("Unable to prepare this image.");
            }

            const cropSize = Math.min(
              image.naturalWidth,
              image.naturalHeight
            );

            const cropX = (image.naturalWidth - cropSize) / 2;
            const cropY = (image.naturalHeight - cropSize) / 2;

            // Fill transparent areas before exporting as JPEG.
            context.fillStyle = "#e6f0f8";
            context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);

            context.drawImage(
              image,
              cropX,
              cropY,
              cropSize,
              cropSize,
              0,
              0,
              PHOTO_SIZE,
              PHOTO_SIZE
            );

            resolve(canvas.toDataURL("image/jpeg", 0.85));
          } catch (error) {
            reject(error);
          } finally {
            URL.revokeObjectURL(objectURL);
          }
        };

        image.onerror = () => {
          URL.revokeObjectURL(objectURL);

          reject(
            new Error(
              "This image format could not be opened. Try a JPG or PNG."
            )
          );
        };

        image.src = objectURL;
      });
    }

    async function handlePhotoSelection(event) {
      const input = event.target;
      const file = input.files?.[0];

      // Let the user choose the same file again.
      input.value = "";

      if (!file) return;

      message.textContent = "";

      if (file.type && !file.type.startsWith("image/")) {
        message.textContent = "Please choose an image file.";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        message.textContent =
          "Please choose a photo smaller than 10 MB.";
        return;
      }

      const request = ++imageRequest;
      setBusy(true);

      try {
        const photo = await preparePhoto(file);

        // Ignore a result if the user has already closed the dialog.
        if (request !== imageRequest || !dialog.open) return;

        draftPhoto = photo;
        preview.src = photo;
      } catch (error) {
        if (request !== imageRequest || !dialog.open) return;

        message.textContent =
          error.message || "Could not open this photo. Try another image.";
      } finally {
        if (request === imageRequest) {
          setBusy(false);
        }
      }
    }

    cameraButton.addEventListener("click", () => {
      cameraInput.click();
    });

    uploadButton.addEventListener("click", () => {
      uploadInput.click();
    });

    cameraInput.addEventListener("change", handlePhotoSelection);
    uploadInput.addEventListener("change", handlePhotoSelection);

    nameInput.addEventListener("input", () => {
      nameInput.setCustomValidity("");
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (processingImage) return;

      const name = nameInput.value.trim();

      if (!name) {
        nameInput.setCustomValidity("Please enter your manager name.");
        nameInput.reportValidity();
        return;
      }

      nameInput.setCustomValidity("");

      commitProfile({
        name: name.slice(0, 30),
        photo: draftPhoto
      });
    });

    defaultButton.addEventListener("click", () => {
      imageRequest += 1;
      setBusy(false);

      // Replaces the stored personal name and photo with defaults.
      draftPhoto = null;
      preview.src = DEFAULT_PHOTO;
      nameInput.value = "";

      commitProfile({
        name: DEFAULT_NAME,
        photo: null
      });
    });

    cancelButton.addEventListener("click", closeProfile);
    editButton.addEventListener("click", openProfile);

    // Escape closes the dialog without saving draft changes.
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeProfile();
    });

    applyProfile();

    // First visit only. Users can skip without creating a profile.
    if (!profile) {
      openProfile();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeManagerProfile
    );
  } else {
    initializeManagerProfile();
  }
})();