/*! Own Your AI calculator. Edit test/own-your-ai-calc.source.js and regenerate assets/own-your-ai-calc.js. */
"use strict";

(function (factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (typeof document !== "undefined") {
    api.mount();
  }
})(function () {
  function num(value) {
    var n = typeof value === "number" ? value : parseFloat(value);
    if (!Number.isFinite(n) || n < 0) {
      return 0;
    }
    return n;
  }

  function calculate(input) {
    var cloud = num(input.cloudMonthly);
    var hours = num(input.hoursPerDay);
    if (hours > 24) {
      hours = 24;
    }
    var upfront = num(input.hardwareCost) + num(input.setupCost);
    var power = num(input.watts) / 1000 * hours * 30.4 * num(input.rate);
    var local = power + num(input.hybridKept);
    var saving = cloud - local;
    var status = "month";
    var month = 1;

    if (saving <= 0) {
      status = "never";
      month = null;
    } else if (upfront > 0) {
      month = Math.ceil(upfront / saving);
      if (month > 120) {
        status = "capped";
        month = null;
      } else if (month < 1) {
        month = 1;
      }
    }

    function saved(months) {
      return cloud * months - (upfront + local * months);
    }

    return {
      powerMonthly: power,
      localMonthly: local,
      upfront: upfront,
      cloudMonthly: cloud,
      monthlySaving: saving,
      status: status,
      month: month,
      savings12: saved(12),
      savings36: saved(36)
    };
  }

  function money(amount) {
    var sign = amount < 0 ? "-" : "";
    var cents = Math.round(Math.abs(amount) * 100);
    var dollars = Math.floor(cents / 100);
    var rest = cents % 100;
    return sign + "$" + dollars + "." + (rest < 10 ? "0" : "") + rest;
  }

  function mount() {
    var cloud = document.getElementById("calc-cloud");
    var tier = document.getElementById("calc-tier");
    var cost = document.getElementById("calc-cost");
    var watts = document.getElementById("calc-watts");
    var hours = document.getElementById("calc-hours");
    var rate = document.getElementById("calc-rate");
    var hybrid = document.getElementById("calc-hybrid");
    var setup = document.getElementById("calc-setup");
    var result = document.getElementById("calc-result");
    var powerEl = document.getElementById("calc-power");
    var yearEl = document.getElementById("calc-year");
    var threeEl = document.getElementById("calc-threeyear");
    var visual = document.getElementById("calc-visual");
    var chart = document.getElementById("calc-chart");
    var cross = document.getElementById("calc-cross");
    var fallback = document.getElementById("calc-fallback");
    if (!cloud || !tier || !result || !chart) {
      return;
    }

    var fields = [cloud, cost, watts, hours, rate, hybrid, setup];
    var filling = false;

    function svg(model) {
      var width = 320;
      var height = 132;
      var pad = 14;
      var max = 1;
      var month;
      var cloudPoint;
      var localPoint;
      for (month = 0; month <= 36; month += 1) {
        cloudPoint = model.cloudMonthly * month;
        localPoint = model.upfront + model.localMonthly * month;
        if (cloudPoint > max) {
          max = cloudPoint;
        }
        if (localPoint > max) {
          max = localPoint;
        }
      }
      function x(m) {
        return (pad + (width - pad * 2) * (m / 36)).toFixed(1);
      }
      function y(value) {
        return (pad + (height - pad * 2) * (1 - value / max)).toFixed(1);
      }
      var cloudPts = "";
      var localPts = "";
      for (month = 0; month <= 36; month += 1) {
        cloudPts += (month ? " " : "") + x(month) + "," + y(model.cloudMonthly * month);
        localPts += (month ? " " : "") + x(month) + "," + y(model.upfront + model.localMonthly * month);
      }
      var mark = "";
      if (model.status === "month" && model.month <= 36) {
        var mx = x(model.month);
        mark = '<line x1="' + mx + '" y1="' + pad + '" x2="' + mx + '" y2="' + (height - pad) + '" stroke="#194167" stroke-dasharray="3 3"/>';
      }
      return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Cloud cost and cost on your hardware over 36 months">' +
        '<polyline fill="none" stroke="#2888d2" stroke-width="3" points="' + cloudPts + '"/>' +
        '<polyline fill="none" stroke="#194167" stroke-width="3" points="' + localPts + '"/>' +
        mark + "</svg>";
    }

    function paint() {
      var model = calculate({
        cloudMonthly: cloud.value,
        hardwareCost: cost.value,
        watts: watts.value,
        hoursPerDay: hours.value,
        rate: rate.value,
        hybridKept: hybrid.value,
        setupCost: setup.value
      });
      var pay = result.getAttribute("data-pay") || "Pays for itself in month {N}";
      var never = result.getAttribute("data-never") || "";
      var over = result.getAttribute("data-over") || "more than 10 years";
      if (model.status === "never") {
        result.textContent = never;
      } else if (model.status === "capped") {
        result.textContent = "Pays for itself in " + over;
      } else {
        result.textContent = pay.replace("{N}", String(model.month));
      }
      powerEl.textContent = money(model.powerMonthly);
      yearEl.textContent = money(model.savings12);
      threeEl.textContent = money(model.savings36);
      chart.innerHTML = svg(model);
      if (cross) {
        cross.hidden = !(model.status === "month" && model.month <= 36);
      }
      var current = num(rate.value);
      Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"), function (button) {
        var preset = num(button.getAttribute("data-rate"));
        button.setAttribute("aria-pressed", Math.abs(current - preset) < 0.0005 ? "true" : "false");
      });
    }

    tier.addEventListener("change", function () {
      var option = tier.options[tier.selectedIndex];
      var presetCost = option.getAttribute("data-cost");
      filling = true;
      if (presetCost === null) {
        cost.value = "";
        watts.value = "";
      } else {
        cost.value = presetCost;
        watts.value = option.getAttribute("data-watts");
      }
      filling = false;
      paint();
    });

    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        if (!filling && (field === cost || field === watts)) {
          tier.value = "custom";
        }
        paint();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"), function (button) {
      button.addEventListener("click", function () {
        rate.value = button.getAttribute("data-rate");
        paint();
      });
    });

    if (visual) {
      visual.hidden = false;
    }
    if (fallback) {
      fallback.hidden = true;
    }
    paint();
  }

  return { calculate: calculate, money: money, mount: mount };
});
