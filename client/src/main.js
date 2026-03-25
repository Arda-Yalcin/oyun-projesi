import { Game } from "./core/game.js";

const canvas = document.getElementById("renderCanvas");
const uiRoot = document.getElementById("ui-root");

const game = new Game(canvas, uiRoot);
game.start();