// Runs on lichess.org pages. After analysis.js imports a game it leaves the
// wanted orientation in sessionStorage; once the import lands on the game page,
// this switches to the /black view if the user played black on chess.com.
(function() {
    const KEY = 'chessChromeOrientation';
    const MAX_AGE_MS = 2 * 60 * 1000;

    let pending;
    try {
        pending = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    } catch (e) {
        pending = null;
    }
    if (!pending) {
        return;
    }

    // Still on the import form (e.g. waiting for submit, or an import error): keep waiting.
    if (/^\/(paste|import)\/?$/.test(location.pathname)) {
        return;
    }

    sessionStorage.removeItem(KEY);
    if (Date.now() - pending.time > MAX_AGE_MS) {
        return;
    }

    // Imported game page. Lichess redirects an import to /game/{8-char id};
    // /{id}/{colour} and /game/{id}/{colour} are also accepted.
    const match = location.pathname.match(/^\/(?:game\/)?(\w{8})(?:\/(white|black))?\/?$/);
    if (!match) {
        return;
    }
    const current = match[2] || 'white';
    if (pending.orientation !== current) {
        location.replace('/game/' + match[1] + '/' + pending.orientation + location.search + location.hash);
    }
})();
