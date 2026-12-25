/**
 * The site's first address. It still opens, but only to send people on to the new one
 * (components/app/MovedScreen.js). Deploy previews have other addresses and aren't affected.
 */
const OLD_HOST = "game-adda-for-fun.netlify.app";
export const NEW_HOST = "playgarage.in";

/** Not without internet: a copy installed from the old address keeps working there. */
export const isMoved = () => window.location.hostname === OLD_HOST && navigator.onLine;

/** Runs in <head> before anything is painted, so the old address never flashes the games. Same rule as `isMoved()`. */
export const MOVED_SCRIPT = `if(location.hostname==="${OLD_HOST}"&&navigator.onLine)document.documentElement.setAttribute("data-moved","")`;

/** The same page at the new address, so a shared link to a game still opens that game. */
export const newAddress = () => `https://${NEW_HOST}${window.location.pathname}${window.location.search}${window.location.hash}`;
