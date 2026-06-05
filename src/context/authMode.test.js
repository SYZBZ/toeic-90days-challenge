import test from "node:test";
import assert from "node:assert/strict";

import { createSessionState } from "./authMode.js";

test("falls back to guest basic mode when Firebase is not configured", () => {
  const state = createSessionState({
    firebaseReady: false,
    user: null,
    guestEnabled: false,
  });

  assert.equal(state.isGuest, true);
  assert.equal(state.canAccessApp, true);
  assert.equal(state.showLogin, false);
  assert.equal(state.user.uid, "guest-local");
});

test("shows login when Firebase is configured and no guest mode is enabled", () => {
  const state = createSessionState({
    firebaseReady: true,
    user: null,
    guestEnabled: false,
  });

  assert.equal(state.isGuest, false);
  assert.equal(state.canAccessApp, false);
  assert.equal(state.showLogin, true);
});

test("keeps signed-in users in cloud mode", () => {
  const state = createSessionState({
    firebaseReady: true,
    user: { uid: "abc123", email: "user@example.com" },
    guestEnabled: false,
  });

  assert.equal(state.isGuest, false);
  assert.equal(state.canAccessApp, true);
  assert.equal(state.showLogin, false);
  assert.equal(state.user.uid, "abc123");
});
