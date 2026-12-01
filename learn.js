const financialViews = {
  annual: {
    label: "RECORDED IN THIS YEAR’S ACCOUNTS",
    value: "£13m",
    formula: "£40m ÷ 5 years + £5m wages",
    detail:
      "£8m of the transfer fee is recognised each year, " +
      "alongside £5m in annual wages."
  },

  cash: {
    label: "MONEY PAID OUT THIS SEASON",
    value: "£25m",
    formula: "£20m fee instalment + £5m wages",
    detail:
      "The remaining £20m transfer fee is due later. " +
      "Cash timing and annual accounting cost are different."
  }
};

// two buttons.
const viewButtons = document.querySelectorAll("[data-view]");

const calculationLabel = document.getElementById("calculation-label");
const calculationValue = document.getElementById("calculation-value");
const calculationFormula = document.getElementById("calculation-formula");
const calculationDetail = document.getElementById("calculation-detail");

function updateFinancialView(selectedButton) {
  const selectedView = selectedButton.dataset.view;
  const information = financialViews[selectedView];

  viewButtons.forEach((button) => {
    const isSelected = button === selectedButton;

    button.setAttribute("aria-pressed", String(isSelected));
  });

  calculationLabel.textContent = information.label;
  calculationValue.textContent = information.value;
  calculationFormula.textContent = information.formula;
  calculationDetail.textContent = information.detail;
}

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateFinancialView(button);
  });
});