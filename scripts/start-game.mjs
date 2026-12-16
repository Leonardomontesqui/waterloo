// Exercise the same form as a first-time player, including on deployed builds.
export async function startGame(page, name = "Alex") {
  await page.locator("#loading").waitFor({ state: "detached", timeout: 55000 });
  await page.locator("#home button").click();
  await page.locator("#player-name").fill(name);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator("#start").waitFor({ state: "detached" });
}

export async function openDoors(page) {
  // Walking through an entrance now requires an intentional press with
  // the door in reach. Leave the automatic sensors to the simulation.
  await page.evaluate(() => {
    const prompt = document.querySelector("#use");
    new MutationObserver(() => {
      if (prompt.getAttribute("aria-label") === "Open door") {
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF" }));
        window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyF" }));
      }
    }).observe(prompt, { attributes: true, attributeFilter: ["aria-label"] });
  });
}

// Mounting includes a walk to the scooter, so the time to reach riding
// speed varies with the distance at which the player pressed Ride.
export function scooterSpeed(page, moving) {
  return page
    .locator("#speed")
    .filter({ hasText: moving ? /^(?:[6-9]|[1-9]\d+) km\/h$/ : /^0 km\/h$/ })
    .waitFor({ timeout: 5000 });
}
