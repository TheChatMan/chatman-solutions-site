"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");
const test = require("node:test");

const root = path.join(__dirname, "..");
const shipped = require(path.join(root, "assets/own-your-ai-calc.js"));
const source = require(path.join(root, "test/own-your-ai-calc.source.js"));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function both(input) {
  const fromShip = shipped.calculate(input);
  const fromSource = source.calculate(input);
  assert.deepEqual(fromShip, fromSource);
  assert.equal(shipped.money(fromShip.powerMonthly), source.money(fromSource.powerMonthly));
  return fromShip;
}

const worked = {
  cloudMonthly: 200,
  hardwareCost: 399,
  watts: 25,
  hoursPerDay: 24,
  rate: 0.194,
  hybridKept: 0,
  setupCost: 0
};

test("default worked example pays off in month 3", function () {
  const result = both(worked);
  assert.equal(result.status, "month");
  assert.equal(result.month, 3);
  assert.equal(shipped.money(result.powerMonthly), "$3.54");
  assert.equal(shipped.money(result.monthlySaving), "$196.46");
  assert.ok(result.savings12 > 0);
  assert.ok(result.savings36 > result.savings12);
});

test("saving at or below zero never pays off", function () {
  const low = both(Object.assign({}, worked, { cloudMonthly: 1 }));
  assert.equal(low.status, "never");
  assert.equal(low.month, null);
  const even = both(Object.assign({}, worked, { cloudMonthly: 0, watts: 0, hardwareCost: 100 }));
  assert.equal(even.monthlySaving, 0);
  assert.equal(even.status, "never");
});

test("zero upfront pays off in month 1", function () {
  const result = both({
    cloudMonthly: 200,
    hardwareCost: 0,
    watts: 0,
    hoursPerDay: 24,
    rate: 0.194,
    hybridKept: 0,
    setupCost: 0
  });
  assert.equal(result.status, "month");
  assert.equal(result.month, 1);
  assert.equal(result.upfront, 0);
});

test("break-even above 120 months is capped", function () {
  const edge = both({
    cloudMonthly: 1,
    hardwareCost: 120,
    watts: 0,
    hoursPerDay: 0,
    rate: 0,
    hybridKept: 0,
    setupCost: 0
  });
  assert.equal(edge.status, "month");
  assert.equal(edge.month, 120);
  const over = both({
    cloudMonthly: 1,
    hardwareCost: 121,
    watts: 0,
    hoursPerDay: 0,
    rate: 0,
    hybridKept: 0,
    setupCost: 0
  });
  assert.equal(over.status, "capped");
  assert.equal(over.month, null);
});

test("hybrid kept spend reduces savings", function () {
  const full = both(worked);
  const hybrid = both(Object.assign({}, worked, { hybridKept: 100 }));
  assert.ok(hybrid.monthlySaving < full.monthlySaving);
  assert.ok(Math.abs(full.savings12 - hybrid.savings12 - 1200) < 0.001);
  assert.ok(hybrid.month > full.month);
});

test("setup cost is part of the upfront amount", function () {
  const result = both(Object.assign({}, worked, { setupCost: 50, watts: 0 }));
  assert.equal(result.upfront, 449);
});

test("non-numbers and negatives are treated as zero", function () {
  const result = both({
    cloudMonthly: "nope",
    hardwareCost: -40,
    watts: null,
    hoursPerDay: undefined,
    rate: "",
    hybridKept: "x",
    setupCost: NaN
  });
  assert.equal(result.powerMonthly, 0);
  assert.equal(result.upfront, 0);
  assert.equal(result.cloudMonthly, 0);
  assert.equal(result.localMonthly, 0);
  assert.equal(result.status, "never");
});

test("hours above 24 count as 24", function () {
  const result = both({
    cloudMonthly: 0,
    hardwareCost: 0,
    watts: 1000,
    hoursPerDay: 30,
    rate: 1,
    hybridKept: 0,
    setupCost: 0
  });
  assert.equal(result.powerMonthly, 24 * 30.4);
});

test("shipped calculator file stays under 4 KB", function () {
  const bytes = fs.statSync(path.join(root, "assets/own-your-ai-calc.js")).size;
  assert.ok(bytes < 4096, "calculator bytes " + bytes);
});

test("guide page matches the calculator and the spec", function () {
  const guide = read("own-your-ai/index.html");
  const home = read("index.html");
  const thanks = read("own-your-ai/thanks/index.html");
  const sitemap = read("sitemap.xml");
  const pages = [home, guide, thanks].join("\n");
  const result = both(worked);

  assert.match(guide, /month 3/);
  assert.match(guide, /\$3\.54/);
  assert.match(guide, /\$196\.46/);
  assert.match(guide, new RegExp(shipped.money(result.savings12).replace("$", "\\$")));
  assert.match(guide, new RegExp(shipped.money(result.savings36).replace("$", "\\$")));
  assert.match(guide, /data-cost="399"/);
  assert.match(guide, /data-cost="0"/);
  assert.match(guide, /data-cost="5600"/);
  assert.match(guide, /data-cost="6950"/);
  assert.match(guide, /data-watts="25"/);
  assert.match(guide, /data-watts="150"/);
  assert.match(guide, /data-watts="240"/);
  assert.match(guide, /value="0\.194"/);
  assert.match(guide, /data-rate="0\.194"/);
  assert.match(guide, /data-rate="0\.138"/);
  assert.match(guide, /EIA, Sept 2026/);
  assert.match(guide, /est\. \$399/);
  assert.match(guide, /est\. \$5,600/);
  assert.match(guide, /est\. \$6,950/);
  assert.match(guide, /est\. 25 W/);
  assert.match(guide, /est\. 150 W/);
  assert.match(guide, /est\. 240 W/);
  assert.match(guide, /last checked Dec 2026/);
  assert.equal((guide.match(/https:\/\/buy\.stripe\.com\/5kQ4gz1noeunciLgN9awo00/g) || []).length, 1);
  assert.equal(guide.includes("stripe.js") || guide.includes("Stripe("), false);
  assert.equal(/<form[^>]*id="consult-form"[^>]*novalidate/i.test(guide), false);
  assert.match(guide, /id="consult-need"[^>]*maxlength="2000"/);
  assert.match(guide, /id="consult-name"[^>]*required/);
  assert.match(guide, /id="consult-email"[^>]*type="email"[^>]*required|id="consult-email"[^>]*required[^>]*type="email"/);
  assert.match(guide, /name="_gotcha"/);
  assert.match(guide, /name="source" value="own-your-ai"/);
  assert.match(guide, /https:\/\/script\.google\.com\/macros\/s\/AKfycbxUYPCPmpUmriiTWYrNUg3j8HW3wSVkpBk0M-GPhQRpd7FZInWZfopSGb7d8clGKnY5\/exec/);

  const homeAction = home.match(/id="contact-form"[^>]*action="([^"]+)"/);
  const guideAction = guide.match(/id="consult-form"[^>]*action="([^"]+)"/);
  assert.ok(homeAction && guideAction);
  assert.equal(guideAction[1], homeAction[1]);
  assert.equal(guideAction[1].includes("@"), false);

  const description = guide.match(/<meta name="description" content="([^"]+)"/);
  assert.ok(description);
  assert.ok(description[1].length <= 155, "description length " + description[1].length);
  assert.match(guide, /<title>Own Your AI: A Plain Guide to Local and Hybrid AI \| Chatman Solutions<\/title>/);

  assert.equal(guide.includes("noindex"), false);
  assert.match(thanks, /noindex/);
  assert.match(sitemap, /https:\/\/chatman\.solutions\/own-your-ai\//);
  assert.equal(sitemap.includes("own-your-ai/thanks"), false);
  assert.match(home, /Free guide: Own Your AI/);
  assert.match(guide, /form-action 'self' https:\/\/script\.google\.com/);
  assert.equal(guide.includes("unsafe-inline"), false);
  assert.equal(guide.includes("[COPY:"), false);
  assert.equal(pages.includes("[COPY:"), false);

  const expected = [
    "page-title",
    "meta-description",
    "og-image-alt",
    "home-footer-link",
    "last-checked-note",
    "footer-note",
    "hero-headline",
    "hero-subhead",
    "hero-btn-calculator",
    "hero-btn-consult",
    "nav-why-local",
    "nav-hybrid",
    "nav-hardware",
    "nav-private",
    "nav-calculator",
    "nav-get-help",
    "why-local-heading",
    "why-local-body",
    "hybrid-heading",
    "hybrid-body",
    "hardware-heading",
    "hardware-intro",
    "hardware-card-starter",
    "hardware-card-workhorse",
    "hardware-card-office",
    "hardware-start-small",
    "private-heading",
    "private-intro",
    "private-table",
    "private-caveat",
    "open-models-heading",
    "open-models-body",
    "calculator-heading",
    "calculator-intro",
    "calc-label-cloud-spend",
    "calc-help-cloud-spend",
    "calc-label-hardware-tier",
    "calc-tier-options",
    "calc-label-hardware-cost",
    "calc-help-hardware-cost",
    "calc-label-watts",
    "calc-help-watts",
    "calc-label-hours",
    "calc-help-hours",
    "calc-label-rate",
    "calc-help-rate",
    "calc-preset-residential",
    "calc-preset-commercial",
    "calc-label-hybrid-kept",
    "calc-help-hybrid-kept",
    "calc-label-setup-cost",
    "calc-help-setup-cost",
    "calc-output-pays-off",
    "calc-output-does-not-pay",
    "calc-output-over-10yr",
    "calc-output-power",
    "calc-output-saved-1yr",
    "calc-output-saved-3yr",
    "calc-chart-cloud-label",
    "calc-chart-local-label",
    "calc-chart-crossover-label",
    "calc-fallback",
    "get-help-heading",
    "get-help-body",
    "consult-form-name-label",
    "consult-form-email-label",
    "consult-form-business-label",
    "consult-form-need-label",
    "consult-form-submit",
    "consult-form-help",
    "consult-cta",
    "consult-cta-button",
    "consult-cta-href",
    "consult-cta-free-call",
    "thanks-page",
    "disclaimers"
  ];
  const found = pages.match(/COPY-SLOT:\s*([a-z0-9-]+)/g).map(function (slot) {
    return slot.split(":")[1].trim();
  });
  assert.deepEqual([...new Set(found)].sort(), [...expected].sort());

  const fresh = [guide, thanks, read("test/own-your-ai-calc.source.js"), read("assets/own-your-ai-calc.js")].join("\n");
  assert.equal(fresh.includes("\u2014"), false);
  assert.equal(fresh.includes("\u2013"), false);
  const emails = fresh.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
  assert.ok(emails.length > 0);
  emails.forEach(function (email) {
    assert.equal(email, "info@chatman.solutions");
  });
  const mailto = '<a href="mailto:info@chatman.solutions">info@chatman.solutions</a>';
  [
    "index.html",
    "thanks.html",
    "404.html",
    "own-your-ai/index.html",
    "own-your-ai/thanks/index.html"
  ].forEach(function (rel) {
    const html = read(rel);
    assert.equal(html.includes(mailto), true, rel);
    const found = html.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
    found.forEach(function (email) {
      assert.equal(email, "info@chatman.solutions", rel);
    });
  });
  assert.match(home, /class="contact-email">Email: <a href="mailto:info@chatman\.solutions">info@chatman\.solutions<\/a>/);
  ["unlock", "revolutionize", "seamless", "game-changer", "leverage", "sovereignty", "t-mobile"].forEach(function (word) {
    assert.equal(guide.toLowerCase().includes(word), false, word);
  });

  const weight = [
    "own-your-ai/index.html",
    "css/styles.css",
    "js/main.js",
    "assets/own-your-ai-calc.js",
    "assets/logo.svg",
    "assets/mark.svg"
  ].reduce(function (sum, rel) {
    return sum + fs.statSync(path.join(root, rel)).size;
  }, 0);
  assert.ok(weight < 150 * 1024, "page weight " + weight);

  const og = fs.readFileSync(path.join(root, "assets/own-your-ai-og.png"));
  assert.ok(og.length < 100 * 1024, "og bytes " + og.length);
  assert.equal(og.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(og.readUInt32BE(16), 1200);
  assert.equal(og.readUInt32BE(20), 630);
});
