export function getMutualFundPurchaseCost(holdings) {
  return holdings.reduce(
    (total, holding) => total + Number(holding.invested_amount || 0),
    0,
  );
}

export function getEpfNetContributions(contributions) {
  return contributions.reduce((total, row) => {
    const direction =
      row.transaction_type.trim().toUpperCase() === "DR" ? -1 : 1;
    return (
      total +
      direction *
        (Number(row.employee_contribution || 0) +
          Number(row.employer_contribution || 0) +
          Number(row.pension_contribution || 0))
    );
  }, 0);
}
