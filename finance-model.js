// Screening model. Currency is INR crore, energy is MWh/year.
(function (root) {
  function calculate({solar, wind, bess, capex, tariff, retail, selfUse, model}) {
    const values = [solar, wind, bess, tariff, retail, selfUse];
    if (!values.every(v => Number.isFinite(v) && v >= 0) || selfUse > 100 ||
        (capex !== null && (!Number.isFinite(capex) || capex < 0)) ||
        !['CAPEX', 'RESCO'].includes(model)) return null;
    const energy = solar * 1925 + wind * 2850;
    const cost = capex === null ? solar * 3.8 + wind * 6.2 + bess * 1.45 : capex;
    // 1 MWh = 1,000 kWh; ₹1 crore = ₹10,000,000.
    const revenue = energy * (model === 'RESCO' ? tariff :
      selfUse / 100 * retail + (1 - selfUse / 100) * tariff) / 10000;
    const opex = cost * 0.0135;
    const operating = revenue - opex;
    const cash = operating - Math.max(0, operating) * 0.15;
    const savings = energy * (retail - tariff) * 25 / 10000;
    let irr = null;
    if (cost > 0 && cash > 0) {
      let low = -1, high = Math.max(1, cash / cost);
      for (let i = 0; i < 100; i++) {
        const rate = (low + high) / 2;
        let present = 0;
        for (let year = 0; year < 25; year++) present = (present + cash) / (1 + rate);
        if (present > cost) low = rate;
        else high = rate;
      }
      irr = (low + high) / 2;
    }
    return {energy, cost, revenue, opex, cash, savings, irr,
      payback: cost > 0 && cash > 0 && cost / cash <= 25 ? cost / cash : null};
  }
  const api = {calculate};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinanceModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
