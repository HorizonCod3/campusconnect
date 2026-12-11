"use strict";
const storageKey = "taukotuutori-breaks-v1";
function getBreaks() { try { return Math.max(0, Number(localStorage.getItem(storageKey)) || 0); } catch { return 0; } }
function saveBreaks(value) { try { localStorage.setItem(storageKey, String(value)); return true; } catch { return false; } }
const completeButton = document.querySelector("#complete-break");
if (completeButton) completeButton.addEventListener("click", () => {
  const count = getBreaks() + 1;
  const saved = saveBreaks(count);
  document.querySelector("#break-status").textContent = saved ? `Hienoa! Tauko kirjattu. Taukoja yhteensä: ${count}.` : "Tallennus ei onnistunut. Tarkista selaimen tallennusasetukset.";
});
const countElement = document.querySelector("#break-count");
if (countElement) {
  countElement.textContent = String(getBreaks());
  document.querySelector("#clear-progress").addEventListener("click", () => {
    if (!window.confirm("Haluatko varmasti nollata taukolaskurin?")) return;
    if (saveBreaks(0)) { countElement.textContent = "0"; document.querySelector("#progress-status").textContent = "Taukolaskuri nollattu."; }
    else document.querySelector("#progress-status").textContent = "Laskuria ei voitu nollata.";
  });
}
const clock = document.querySelector("#clock");
if (clock) {
  const minutesInput = document.querySelector("#minutes");
  const start = document.querySelector("#start");
  const pause = document.querySelector("#pause");
  const reset = document.querySelector("#reset");
  const status = document.querySelector("#timer-status");
  let remaining = 25 * 60, interval = null, deadline = null;
  const format = seconds => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  function render() { clock.textContent = format(remaining); }
  function stop() { if (interval !== null) clearInterval(interval); interval = null; deadline = null; }
  function tick() {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); render();
    if (remaining === 0) { stop(); start.disabled = false; pause.disabled = true; minutesInput.disabled = false; start.textContent = "Käynnistä uudelleen"; status.textContent = "Opiskelujakso päättyi. On liiketauon aika!"; }
  }
  minutesInput.addEventListener("change", () => { if (interval !== null) return; const n = Number(minutesInput.value); if (!Number.isInteger(n) || n < 1 || n > 180) { minutesInput.value = "25"; remaining = 1500; status.textContent = "Valitse kokonaisluku väliltä 1–180."; } else { remaining = n * 60; status.textContent = "Valmis aloittamaan."; } render(); });
  start.addEventListener("click", () => {
    if (interval !== null) return;
    const n = Number(minutesInput.value);
    if (!Number.isInteger(n) || n < 1 || n > 180) { status.textContent = "Anna opiskeluaika väliltä 1–180 minuuttia."; minutesInput.focus(); return; }
    if (remaining === 0) remaining = n * 60;
    deadline = Date.now() + remaining * 1000;
    interval = setInterval(tick, 250);
    start.disabled = true; pause.disabled = false; minutesInput.disabled = true;
    status.textContent = "Ajastin käynnissä.";
  });
  pause.addEventListener("click", () => { tick(); if (interval === null) return; stop(); start.disabled = false; pause.disabled = true; start.textContent = "Jatka ajastinta"; status.textContent = "Ajastin keskeytetty."; });
  reset.addEventListener("click", () => { stop(); minutesInput.disabled = false; start.disabled = false; pause.disabled = true; start.textContent = "Käynnistä ajastin"; const n = Number(minutesInput.value); remaining = Number.isInteger(n) && n >= 1 && n <= 180 ? n * 60 : 1500; render(); status.textContent = "Ajastin nollattu."; });
  document.addEventListener("visibilitychange", () => { if (interval !== null) tick(); });
}
