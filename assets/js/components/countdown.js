import { dateInZone, nextDailyTime } from "../daily.js";

/*____________________________________ DAILY COUNTDOWN ____________________________________*/

export function startCountdown(root, { timezone, mode, date, onDateChange }) {
  const byId = (id) => root.querySelector(`#${id}`);
  let deadline = nextDailyTime(timezone);
  let clockTimer;
  let clockDate;
  function tick() {
    clearTimeout(clockTimer);
    const now = Date.now();
    const today = dateInZone(timezone, now);
    if (clockDate !== today) {
      clockDate = today;
      onDateChange(today);
    }
    const newerExhibition = mode === "daily" && date < today;
    byId("next-exhibition-countdown").hidden = newerExhibition;
    byId("today-link").hidden = !newerExhibition;
    byId("today-link").href = `?daily=${today}`;
    const message = newerExhibition
      ? "A new exhibition is available. You can finish your current visit."
      : "";
    if (byId("new-exhibition-status").textContent !== message)
      byId("new-exhibition-status").textContent = message;
    if (now >= deadline) deadline = nextDailyTime(timezone, now);
    const minutes = Math.ceil((deadline - now) / 60000);
    const hours = Math.floor(minutes / 60);
    byId("countdown").textContent = `${hours}h ${String(minutes % 60).padStart(2, "0")}m`;
    clockTimer = setTimeout(tick, 60000 - (now % 60000));
  }
  tick();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(clockTimer);
    else tick();
  });
  window.addEventListener("pageshow", tick);
  window.addEventListener("pagehide", () => clearTimeout(clockTimer));
}
