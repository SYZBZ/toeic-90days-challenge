export const GUEST_USER = {
  uid: "guest-local",
  email: "guest@local",
  isAnonymous: true,
};

export function createSessionState({ firebaseReady, user, guestEnabled }) {
  if (user?.uid) {
    return {
      user,
      isGuest: false,
      canAccessApp: true,
      showLogin: false,
    };
  }

  if (!firebaseReady || guestEnabled) {
    return {
      user: GUEST_USER,
      isGuest: true,
      canAccessApp: true,
      showLogin: false,
    };
  }

  return {
    user: null,
    isGuest: false,
    canAccessApp: false,
    showLogin: true,
  };
}
