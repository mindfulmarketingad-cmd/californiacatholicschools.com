(function () {
  function isAppleMobile() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }

  function isMobile() {
    if (isAppleMobile()) return true;
    return /Android/i.test(navigator.userAgent || "");
  }

  function appleHref(link) {
    var lat = link.getAttribute("data-lat");
    var lng = link.getAttribute("data-lng");
    var address = link.getAttribute("data-address") || "";
    var name = link.getAttribute("data-name") || "";
    var daddr = lat && lng ? lat + "," + lng : address;
    if (!daddr) return "";
    var href = "https://maps.apple.com/?daddr=" + encodeURIComponent(daddr);
    if (name) href += "&q=" + encodeURIComponent(name);
    return href;
  }

  function rewrite(link) {
    if (!link || !link.getAttribute || link.getAttribute("data-directions") == null) return;
    if (isAppleMobile()) {
      var href = appleHref(link);
      if (href) link.setAttribute("href", href);
    }
    if (isMobile()) link.removeAttribute("target");
  }

  function rewriteAll() {
    var links = document.querySelectorAll("a[data-directions]");
    for (var i = 0; i < links.length; i++) rewrite(links[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rewriteAll);
  else rewriteAll();

  document.addEventListener(
    "click",
    function (event) {
      var node = event.target;
      var link = node && node.closest ? node.closest("a[data-directions]") : null;
      if (link) rewrite(link);
    },
    true,
  );
})();
