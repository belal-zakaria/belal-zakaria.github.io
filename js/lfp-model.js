/* LiFePO4 lithium accessibility model.
   Same equations and constants as the full simulator
   (github.com/belal-zakaria/lfp-transport-simulator, index.html, function model).
   N = L / 0.300 nm, lambda = -N ln(1 - f), P_open = exp(-lambda) = (1 - f)^N,
   phi = [2 - (2 + lambda) e^-lambda] / lambda,
   Gamma(T) = 0.10 s^-1 * exp[-(0.71 eV / kB)(1/T - 1/298.15 K)],
   phi_t = min(1, phi + 2 Gamma(T) t / N). */
(function () {
  'use strict';
  var C = { l_nm: 0.300, GammaRef: 0.10, Tref: 298.15, EA: 0.71, kB: 8.617333262e-5 };
  function phiFromLambda(lam) { return (-2 * Math.expm1(-lam) - lam * Math.exp(-lam)) / lam; }
  function gammaAt(TC) { var TK = TC + 273.15; return C.GammaRef * Math.exp(-(C.EA / C.kB) * (1 / TK - 1 / C.Tref)); }
  function model(fPct, L, TC, t) {
    var f = fPct / 100, N = L / C.l_nm, lam = 0, Popen = 1, phi = 1;
    if (f > 0) { lam = -N * Math.log1p(-f); Popen = Math.exp(-lam); phi = phiFromLambda(lam); }
    phi = Math.min(1, Math.max(0, phi));
    var Gamma = gammaAt(TC), byp = 2 * Gamma * t / N;
    return { f: f, N: N, lam: lam, Popen: Popen, phi: phi, Gamma: Gamma, phiT: Math.min(1, phi + byp) };
  }
  window.LFP = { C: C, model: model, gammaAt: gammaAt,
    CASES: [
      { id: 'A', name: 'Baseline', f: 1.67, L: 150 },
      { id: 'B', name: 'Fewer antisites', f: 0.67, L: 150 },
      { id: 'C', name: 'Shorter channels', f: 1.67, L: 100 },
      { id: 'D', name: 'Combined changes', f: 0.67, L: 100 }] };
})();
