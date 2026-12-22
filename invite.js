(function () {
  var params = new URLSearchParams(window.location.search);
  var guestId = (params.get("g") || "").trim();
  var greeting = document.getElementById("guest-hello");
  var membersBox = document.getElementById("guest-members");
  var frame = document.getElementById("rsvp-frame");
  var fallback = document.getElementById("form-fallback");
  var formBase = "https://forms.yandex.ru/u/6b294786de8ec35e291946ef/";

  function guestLabel(guest) {
    if (!guest) return "";
    if (guest.type === "group") {
      var members = (guest.members || []).join(", ");
      return members ? guest.name + ": " + members : guest.name;
    }
    return guest.name;
  }

  function guestCount(guest) {
    if (!guest) return "";
    if (guest.type === "group") return String((guest.members || []).length || 0);
    return "1";
  }

  function formUrl(guest, iframe) {
    var url = formBase + "?";
    if (iframe) url += "iframe=1&";
    if (guest) {
      url += "guest_name=" + encodeURIComponent(guestLabel(guest));
      url += "&invite_kind=" + encodeURIComponent(guest.type === "group" ? "group" : "single");
      url += "&guest_count=" + encodeURIComponent(guestCount(guest));
      var who = guest.type === "group" ? (guest.members || []).join(", ") : guest.name;
      if (who) url += "&who_comes=" + encodeURIComponent(who);
    }
    return url.replace(/[?&]$/, "");
  }

  function applyGuest(guest) {
    if (guest && greeting) {
      greeting.hidden = false;
      if (guest.type === "group") {
        greeting.textContent = "Дорогие гости, " + (guest.hello || guest.name);
      } else {
        greeting.textContent = "Дорогой гость, " + (guest.hello || guest.name);
      }
    }
    if (membersBox) {
      if (guest && guest.type === "group" && guest.members && guest.members.length) {
        membersBox.hidden = false;
        membersBox.textContent = "Приглашены: " + guest.members.join(", ");
      } else {
        membersBox.hidden = true;
        membersBox.textContent = "";
      }
    }
    if (frame) frame.src = formUrl(guest, true);
    if (fallback) fallback.href = formUrl(guest, false);
  }

  if (!guestId) {
    applyGuest(null);
    return;
  }

  fetch("guests.json", { cache: "no-store" })
    .then(function (response) { return response.json(); })
    .then(function (guests) {
      var guest = (guests || []).find(function (item) { return item.id === guestId; });
      applyGuest(guest || null);
    })
    .catch(function () {
      applyGuest(null);
    });
})();
