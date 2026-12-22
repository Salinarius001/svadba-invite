(function () {
  var params = new URLSearchParams(window.location.search);
  var guestId = (params.get("g") || "").trim();
  var greeting = document.getElementById("guest-hello");
  var frame = document.getElementById("rsvp-frame");
  var fallback = document.getElementById("form-fallback");
  var formBase = "https://forms.yandex.ru/u/6b294786de8ec35e291946ef/";

  function formUrl(guestName, iframe) {
    var url = formBase + "?";
    if (iframe) url += "iframe=1&";
    if (guestName) url += "guest_name=" + encodeURIComponent(guestName);
    return url.replace(/[?&]$/, "");
  }

  function applyGuest(guest) {
    if (guest && greeting) {
      greeting.hidden = false;
      greeting.textContent = "Дорогой гость, " + (guest.hello || guest.name);
    }
    var name = guest ? guest.name : "";
    if (frame) frame.src = formUrl(name, true);
    if (fallback) fallback.href = formUrl(name, false);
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
