"use strict";

/* Form actions live on #contact-form and #consult-form.
   Both post to the same endpoint. Do not put an email address in this file. */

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

  function formspreeDetail(data) {
    var parts = [];
    var errors = data && data.errors;
    var i;
    if (errors && typeof errors.length === "number") {
      for (i = 0; i < errors.length; i++) {
        if (errors[i] && errors[i].message) {
          parts.push(errors[i].message);
        }
      }
    }
    return parts.join(" ");
  }

  function postForm(form, signal) {
    return fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
      credentials: "omit",
      signal: signal
    }).then(function (response) {
      return response.json().then(
        function (data) {
          return { ok: response.ok, data: data };
        },
        function () {
          return { ok: response.ok, data: null };
        }
      );
    });
  }

  function mailtoAnchor() {
    var link = document.createElement("a");
    link.href = "mailto:info@chatman.solutions";
    link.appendChild(document.createTextNode("info@chatman.solutions"));
    return link;
  }

  function failureNodes(lead, detail) {
    var nodes = [document.createTextNode(lead)];
    if (detail) {
      nodes.push(document.createTextNode(detail + " "));
    }
    nodes.push(document.createTextNode("Email "));
    nodes.push(mailtoAnchor());
    nodes.push(document.createTextNode(", or try again."));
    return nodes;
  }

  var form = document.getElementById("contact-form");
  if (form && window.fetch) {
    var statusEl = document.getElementById("form-status");
    var submitBtn = form.querySelector("button[type='submit']");
    var fields = ["name", "email", "phone", "message"];
    var sending = false;
    var leaving = false;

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

    function showFailure(detail) {
      setStatus(failureNodes("The message did not send. ", detail));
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

      var trap = field("_gotcha");
      if (trap && trap.value.trim() !== "") {
        window.location.href = "thanks.html#message-sent";
        return;
      }

      field("name").value = result.name;
      field("email").value = result.email;
      field("phone").value = result.phone;
      field("message").value = result.message;

      setBusy(true);
      var controller = new AbortController();
      var timer = window.setTimeout(function () {
        controller.abort();
      }, 20000);

      postForm(form, controller.signal)
        .then(function (sent) {
          if (sent.ok) {
            leaving = true;
            window.location.href = "thanks.html#message-sent";
            return;
          }
          showFailure(formspreeDetail(sent.data));
        })
        .catch(function () {
          showFailure("");
        })
        .then(function () {
          window.clearTimeout(timer);
          if (!leaving) {
            setBusy(false);
          }
        });
    });
  }

  /* Consult form on /own-your-ai/. Same endpoint as #contact-form. */
  var consult = document.getElementById("consult-form");
  if (!consult || !window.fetch) {
    return;
  }

  var consultStatus = document.getElementById("consult-status");
  var consultBtn = consult.querySelector("button[type='submit']");
  var sendLabel = consultBtn.textContent;
  var consultSending = false;
  var consultLeaving = false;

  function showConsultFailure(detail) {
    consultStatus.replaceChildren.apply(consultStatus, failureNodes("The note did not send. ", detail));
    consultStatus.focus();
  }

  function setConsultBusy(isBusy) {
    consultSending = isBusy;
    consultBtn.disabled = isBusy;
    consultBtn.textContent = isBusy ? "Sending..." : sendLabel;
    consultBtn.setAttribute("aria-busy", isBusy ? "true" : "false");
  }

  consult.addEventListener("submit", function (event) {
    event.preventDefault();
    if (consultSending) {
      return;
    }

    consultStatus.textContent = "";
    var honey = consult.elements["_gotcha"];
    if (honey && honey.value.trim() !== "") {
      window.location.href = "thanks/";
      return;
    }

    setConsultBusy(true);
    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, 20000);

    postForm(consult, controller.signal)
      .then(function (sent) {
        if (sent.ok) {
          consultLeaving = true;
          window.location.href = "thanks/";
          return;
        }
        showConsultFailure(formspreeDetail(sent.data));
      })
      .catch(function () {
        showConsultFailure("");
      })
      .then(function () {
        window.clearTimeout(timer);
        if (!consultLeaving) {
          setConsultBusy(false);
        }
      });
  });
})();
