const measurementId = "G-EDPD1F0ZGQ";

if (/^G-[A-Z0-9]+$/.test(measurementId) && !["localhost", "127.0.0.1"].includes(location.hostname)) {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", measurementId);
  window.trackMenuEvent = (name, parameters = {}) => gtag("event", name, parameters);
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
  document.head.appendChild(tag);
}
