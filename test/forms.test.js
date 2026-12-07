"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");
const test = require("node:test");

const root = path.join(__dirname, "..");
const endpoint = "https://formspree.io/f/xoewqzda";

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function formTag(html, id) {
  const tag = html.match(new RegExp('<form id="' + id + '"[^>]*>'));
  assert.ok(tag, id);
  return tag[0];
}

function honeypot(html, id) {
  const tag = html.match(new RegExp('<input id="' + id + '"[^>]*>'));
  assert.ok(tag, id);
  assert.match(tag[0], /name="_gotcha"/);
  assert.match(tag[0], /type="text"/);
  assert.match(tag[0], /tabindex="-1"/);
  assert.match(tag[0], /autocomplete="off"/);
  assert.match(tag[0], /aria-hidden="true"/);
  return tag[0];
}

test("both forms post to Formspree and keep a gotcha honeypot", function () {
  const home = read("index.html");
  const guide = read("own-your-ai/index.html");
  const homeForm = formTag(home, "contact-form");
  const guideForm = formTag(guide, "consult-form");

  assert.match(homeForm, new RegExp('action="' + endpoint + '"'));
  assert.match(guideForm, new RegExp('action="' + endpoint + '"'));
  assert.match(homeForm, /method="POST"/);
  assert.match(guideForm, /method="POST"/);

  honeypot(home, "company");
  honeypot(guide, "consult-company");
  assert.match(home, /class="hp"[^>]*aria-hidden="true"/);
  assert.match(guide, /class="hp"[^>]*aria-hidden="true"/);

  assert.match(home, /<input id="email" name="email" type="email"/);
  assert.match(guide, /<input id="consult-email" name="email" type="email"/);
  assert.match(home, /name="_subject" value="New contact from chatman\.solutions"/);
  assert.match(guide, /name="_subject" value="Own Your AI consult request"/);
  assert.match(home, /name="source" value="contact"/);
  assert.match(guide, /name="source" value="own-your-ai"/);

  ["_template", "_captcha", "_next", "_honey"].forEach(function (name) {
    assert.equal(home.includes('name="' + name + '"'), false, name);
    assert.equal(guide.includes('name="' + name + '"'), false, name);
  });

  const csp = /connect-src 'self' https:\/\/formspree\.io; form-action 'self' https:\/\/formspree\.io/;
  assert.match(home, csp);
  assert.match(guide, csp);
});

test("script posts FormData to the form action and treats an OK response as success", function () {
  const js = read("js/main.js");
  assert.match(js, /body: new FormData\(form\)/);
  assert.match(js, /headers: \{ Accept: "application\/json" \}/);
  assert.match(js, /ok: response\.ok/);
  assert.match(js, /thanks\.html#message-sent/);
  assert.match(js, /window\.location\.href = "thanks\/"/);
  assert.match(js, /mailto:info@chatman\.solutions/);
  assert.match(js, /errors\[i\]\.message/);
  assert.match(js, /submitBtn\.disabled = isBusy/);
  assert.match(js, /consultBtn\.disabled = isBusy/);
  assert.equal(js.includes("ajaxEndpoint"), false);
  assert.equal(js.includes("_honey"), false);
  assert.equal(js.includes("_template"), false);
  assert.equal(js.includes("_captcha"), false);
  assert.equal(js.includes("_next"), false);
});
