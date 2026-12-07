"use strict";

/* FORM_ENDPOINT is the contact form action in index.html.
   The Own Your AI consult form posts to the same alias.
   Do not put an email address in this file. */

(function () {
  var nav = document.querySelector(".nav");
  if (nav) {
    nav.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link) {
        nav.removeAttribute("open");
      }
    });
  }

  var guideNav = document.querySelector(".guide-nav-collapse");
  if (guideNav) {
    guideNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        guideNav.removeAttribute("open");
      }
    });
  }

  var form = document.getElementById("contact-form");
  if (!form) {
    return;
  }

  var FORM_ENDPOINT = form.getAttribute("action");
  var statusEl = document.getElementById("form-status");
  var submitBtn = form.querySelector("button[type='submit']");
  var booking = document.querySelector("[data-booking]");
  var bookingUrl = booking ? booking.getAttribute("href") : "";
  var fields = ["name", "email", "phone", "message"];
  var sending = false;

  form.noValidate = true;

  function field(name) {
    return form.elements[name];
  }

  function clearErrors() {
    fields.forEach(function (name) {
      var input = document.getElementById(name);
      var error = document.getElementById(name + "-error");
      if (input) {
        input.removeAttribute("aria-invalid");
      }
      if (error) {
        error.textContent = "";
      }
    });
  }

  function setStatus(nodes) {
    statusEl.replaceChildren.apply(statusEl, nodes);
    statusEl.focus();
  }

  function textNode(value) {
    return document.createTextNode(value);
  }

  function bookingAnchor(label) {
    var link = document.createElement("a");
    link.href = bookingUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.appendChild(textNode(label));
    var note = document.createElement("span");
    note.className = "visually-hidden";
    note.textContent = " (opens in a new tab)";
    link.appendChild(note);
    return link;
  }

  function showFailure() {
    setStatus([
      textNode("The message did not send. "),
      bookingAnchor("Book a free 15-min call"),
      textNode(", or try again in a moment.")
    ]);
  }

  function showSuccess() {
    setStatus([
      textNode("Thanks. Your message is on its way. If it is time-sensitive, you can also "),
      bookingAnchor("book a free 15-min call"),
      textNode(".")
    ]);
  }

  function validate() {
    var name = field("name").value.trim();
    var email = field("email").value.trim();
    var phone = field("phone").value.trim();
    var message = field("message").value.trim();
    var errors = [];

    if (!name) {
      errors.push(["name", "Please add your name."]);
    } else if (name.length > 120) {
      errors.push(["name", "Please use a shorter name."]);
    }

    if (!email) {
      errors.push(["email", "Please add your email."]);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(["email", "Please enter a valid email."]);
    }

    if (phone && !/^[0-9+().\-\s]{7,30}$/.test(phone)) {
      errors.push(["phone", "Please check the phone number, or leave it blank."]);
    }

    if (!message) {
      errors.push(["message", "Please write a short message."]);
    } else if (message.length < 10) {
      errors.push(["message", "Please add a little more detail."]);
    } else if (message.length > 5000) {
      errors.push(["message", "Please shorten the message."]);
    }

    return {
      name: name,
      email: email,
      phone: phone,
      message: message,
      errors: errors
    };
  }

  function ajaxEndpoint(endpoint) {
    var url = new URL(endpoint, window.location.href);
    if (url.pathname.indexOf("/ajax/") !== 0) {
      url.pathname = "/ajax" + (url.pathname.charAt(0) === "/" ? url.pathname : "/" + url.pathname);
    }
    return url.href;
  }

  function setBusy(isBusy) {
    sending = isBusy;
    submitBtn.disabled = isBusy;
    submitBtn.textContent = isBusy ? "Sending…" : "Send message";
    submitBtn.setAttribute("aria-busy", isBusy ? "true" : "false");
  }

  form.addEventListener("input", function (event) {
    var input = event.target;
    if (!input.id) {
      return;
    }
    var error = document.getElementById(input.id + "-error");
    if (!error) {
      return;
    }
    input.removeAttribute("aria-invalid");
    error.textContent = "";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }

    clearErrors();
    statusEl.replaceChildren();
    var result = validate();

    if (result.errors.length) {
      result.errors.forEach(function (item) {
        var input = document.getElementById(item[0]);
        var error = document.getElementById(item[0] + "-error");
        input.setAttribute("aria-invalid", "true");
        error.textContent = item[1];
      });
      setStatus([textNode("Please fix the fields below.")]);
      document.getElementById(result.errors[0][0]).focus();
      return;
    }

    if (field("_honey").value.trim() !== "") {
      form.reset();
      showSuccess();
      return;
    }

    var payload = {
      name: result.name,
      email: result.email,
      phone: result.phone,
      message: result.message,
      _subject: field("_subject").value,
      _template: field("_template").value,
      _captcha: field("_captcha").value,
      _next: field("_next").value
    };

    setBusy(true);
    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, 20000);

    fetch(ajaxEndpoint(FORM_ENDPOINT), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams(payload),
      credentials: "omit",
      signal: controller.signal
    })
      .then(function (response) {
        return response.json().then(
          function (data) {
            return { ok: response.ok, data: data };
          },
          function () {
            return { ok: false, data: null };
          }
        );
      })
      .then(function (result) {
        var success = result.data && (result.data.success === true || result.data.success === "true");
        if (result.ok && success) {
          form.reset();
          showSuccess();
          return;
        }
        showFailure();
      })
      .catch(function () {
        showFailure();
      })
      .then(function () {
        window.clearTimeout(timer);
        setBusy(false);
      });
  });
})();

/* Consult form on /own-your-ai/. Same FormSubmit alias as #contact-form.
   The alias lives only on the form action. Browser checks stay on. */
(function () {
  var form = document.getElementById("consult-form");
  if (!form || !window.fetch) {
    return;
  }

  var endpoint = form.getAttribute("action");
  var statusEl = document.getElementById("consult-status");
  var submitBtn = form.querySelector("button[type='submit']");
  var sendLabel = submitBtn.textContent;
  var sending = false;
  var leaving = false;

  function ajaxEndpoint(url) {
    var parsed = new URL(url, window.location.href);
    if (parsed.pathname.indexOf("/ajax/") !== 0) {
      parsed.pathname = "/ajax" + (parsed.pathname.charAt(0) === "/" ? parsed.pathname : "/" + parsed.pathname);
    }
    return parsed.href;
  }

  function setBusy(isBusy) {
    sending = isBusy;
    submitBtn.disabled = isBusy;
    submitBtn.textContent = isBusy ? "Sending..." : sendLabel;
    submitBtn.setAttribute("aria-busy", isBusy ? "true" : "false");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }

    statusEl.textContent = "";
    var honey = form.elements["_honey"];
    if (honey && honey.value.trim() !== "") {
      window.location.href = "thanks/";
      return;
    }

    setBusy(true);
    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, 20000);

    fetch(ajaxEndpoint(endpoint), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams(new FormData(form)),
      credentials: "omit",
      signal: controller.signal
    })
      .then(function (response) {
        return response.json().then(
          function (data) {
            return { ok: response.ok, data: data };
          },
          function () {
            return { ok: false, data: null };
          }
        );
      })
      .then(function (result) {
        var success = result.data && (result.data.success === true || result.data.success === "true");
        if (result.ok && success) {
          leaving = true;
          window.location.href = "thanks/";
          return;
        }
        statusEl.textContent = "The note did not send. Try again in a moment.";
        statusEl.focus();
      })
      .catch(function () {
        statusEl.textContent = "The note did not send. Try again in a moment.";
        statusEl.focus();
      })
      .then(function () {
        window.clearTimeout(timer);
        if (!leaving) {
          setBusy(false);
        }
      });
  });
})();
