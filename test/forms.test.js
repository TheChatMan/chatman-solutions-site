"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");
const test = require("node:test");

const root = path.join(__dirname, "..");
const endpoint = "https://script.google.com/macros/s/AKfycbxUYPCPmpUmriiTWYrNUg3j8HW3wSVkpBk0M-GPhQRpd7FZInWZfopSGb7d8clGKnY5/exec";

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function formTag(html, id) {
  const tag = html.match(new RegExp('<form id="' + id + '"[^>]*>'));
  assert.ok(tag, id);
  return tag[0];
}

function actionOf(tag) {
  const action = tag.match(/action="([^"]+)"/);
  assert.ok(action);
  return action[1];
}

function honeypot(html, id) {
  const tag = html.match(new RegExp('<input id="' + id + '"[^>]*>'));
  assert.ok(tag, id);
  assert.match(tag[0], /name="_gotcha"/);
  assert.match(tag[0], /type="text"/);
  assert.match(tag[0], /tabindex="-1"/);
  assert.match(tag[0], /autocomplete="off"/);
  assert.match(tag[0], /aria-hidden="true"/);
}

test("both forms post to the Apps Script web app and keep a gotcha honeypot", function () {
  const home = read("index.html");
  const guide = read("own-your-ai/index.html");
  const homeForm = formTag(home, "contact-form");
  const guideForm = formTag(guide, "consult-form");

  assert.equal(actionOf(homeForm), endpoint);
  assert.equal(actionOf(guideForm), endpoint);
  assert.match(homeForm, /method="POST"/);
  assert.match(guideForm, /method="POST"/);

  honeypot(home, "company");
  honeypot(guide, "consult-company");
  assert.match(home, /class="hp"[^>]*aria-hidden="true"/);
  assert.match(guide, /class="hp"[^>]*aria-hidden="true"/);

  assert.match(home, /<input id="email" name="email" type="email"/);
  assert.match(guide, /<input id="consult-email" name="email" type="email"/);
  assert.match(home, /name="source" value="contact"/);
  assert.match(guide, /name="source" value="own-your-ai"/);
  assert.equal(home.includes('name="_subject"'), false);
  assert.equal(guide.includes('name="_subject"'), false);

  ["_template", "_captcha", "_next", "_honey"].forEach(function (name) {
    assert.equal(home.includes('name="' + name + '"'), false, name);
    assert.equal(guide.includes('name="' + name + '"'), false, name);
  });

  const csp = "connect-src 'self' https://script.google.com https://script.googleusercontent.com; form-action 'self' https://script.google.com";
  assert.equal(home.includes(csp), true);
  assert.equal(guide.includes(csp), true);
});

test("script posts urlencoded fields and treats data.ok as success", function () {
  const js = read("js/main.js");
  assert.match(js, /body: new URLSearchParams\(new FormData\(form\)\)/);
  assert.match(js, /redirect: "follow"/);
  assert.match(js, /data\.ok === true/);
  assert.match(js, /thanks\.html#message-sent/);
  assert.match(js, /window\.location\.href = "thanks\/"/);
  assert.match(js, /mailto:info@chatman\.solutions/);
  assert.match(js, /errors\[i\]\.message/);
  assert.match(js, /submitBtn\.disabled = isBusy/);
  assert.match(js, /consultBtn\.disabled = isBusy/);
  assert.equal(js.includes("headers:"), false);
  assert.equal(js.includes("Accept"), false);
  assert.equal(js.includes("Content-Type"), false);
  assert.equal(js.includes("response.ok"), false);
  assert.equal(js.includes("ajaxEndpoint"), false);
  assert.equal(js.includes("_honey"), false);
  assert.equal(js.includes("_subject"), false);
  assert.equal(js.includes("_template"), false);
  assert.equal(js.includes("_captcha"), false);
  assert.equal(js.includes("_next"), false);
});

test("referral form reuses the Apps Script endpoint and packs extra fields into message", function () {
  const page = read("refer/index.html");
  const form = formTag(page, "referral-form");
  assert.equal(actionOf(form), endpoint);
  assert.match(form, /method="POST"/);
  honeypot(page, "referral-company");
  assert.match(page, /class="hp"[^>]*aria-hidden="true"/);
  assert.match(page, /<input id="referral-email" name="email" type="email"[^>]*required/);
  assert.match(page, /<input id="referral-name" name="name" type="text"[^>]*required/);
  assert.match(page, /<input id="referral-phone" name="phone" type="tel"/);
  assert.equal(page.includes('id="referral-phone" name="phone" type="tel" autocomplete="tel" maxlength="30" required'), false);
  assert.match(page, /<input id="referral-who" name="referral_who"[^>]*required/);
  assert.match(page, /<input id="referral-contact" name="referral_contact"[^>]*required/);
  assert.match(page, /name="referral_aware" type="radio" value="Yes" required/);
  assert.match(page, /name="referral_aware" type="radio" value="Not yet, I'll introduce us" required/);
  assert.match(page, /<label for="referral-notes">Anything I should know\?<\/label>/);
  assert.equal(/<textarea id="referral-notes"[^>]*required/.test(page), false);
  assert.match(page, /name="message"/);
  assert.match(page, /name="source" value="referral"/);
  assert.match(page, /name="form_type" value="referral"/);
  assert.match(page, /<label for="referral-name">Your name<\/label>/);
  assert.match(page, /<label for="referral-email">Your email<\/label>/);
  assert.match(page, /<label for="referral-phone">Your phone<\/label>/);
  assert.match(page, /<label for="referral-who">Who you're referring: name and business<\/label>/);
  assert.match(page, /<label for="referral-contact">Their email or phone<\/label>/);
  assert.match(page, /<legend>Do they know you're sending them my way\?<\/legend>/);
  assert.match(page, />Send referral</);
  assert.match(page, /Know someone who says "We want AI, but not in the cloud"\?/);
  assert.match(page, /I'll pay you 5%<a class="fine-star" href="#fine-print" aria-label="see fine print"><sup>\*<\/sup><\/a>!/);
  assert.match(page, /Send the referral below before they sign\./);
  assert.match(page, /I'll reach out, or you can introduce us\./);
  assert.match(page, /They sign, you get paid\.<a class="fine-star" href="#fine-print" aria-label="see fine print"><sup>\*<\/sup><\/a>/);
  assert.match(page, /id="fine-print"/);
  assert.match(page, /<sup>\*<\/sup>5% of what they pay Chatman Solutions for their first installation, paid 30 days after we're paid\./);
  assert.match(page, /The referral has to come in through this form before the client signs\./);
  assert.match(page, /One referral fee per client\./);
  assert.match(page, /New clients only\./);
  assert.equal(page.includes("first signed project"), false);
  assert.equal(page.includes("\u2014"), false);

  const csp = "connect-src 'self' https://script.google.com https://script.googleusercontent.com; form-action 'self' https://script.google.com";
  assert.equal(page.includes(csp), true);

  const js = read("js/main.js");
  const referral = js.split("/* Referral form on /refer/")[1];
  assert.ok(referral);
  assert.equal(referral.includes("location.href"), false);
  assert.match(referral, /Thanks\. I got your referral and I'll follow up with you\./);
  assert.match(referral, /Form type: referral/);
  assert.match(referral, /Your phone: /);
  assert.match(referral, /Who you're referring: name and business: /);
  assert.match(referral, /Their email or phone: /);
  assert.match(referral, /Do they know you're sending them my way\? /);
  assert.match(referral, /Anything I should know\? /);
  assert.match(referral, /elements\.message\.value = packedReferralMessage\(\)/);
  assert.match(js, /referralBtn\.disabled = isBusy/);

  assert.match(read("sitemap.xml"), /https:\/\/chatman\.solutions\/refer\//);
  assert.match(read("index.html"), /href="refer\/">Refer a client</);
});
