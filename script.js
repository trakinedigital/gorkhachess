/* =========================================================
   GorkhaChess site config. Edit this block to update content.
   ========================================================= */
const CONFIG = {
  links: {
    worldchess: "https://worldchess.com/community/gorkhachess",
    worldchessProfile: "#", // TODO: Aniruddha's World Chess profile URL
    fide: "#",              // TODO: FIDE profile URL
    lichess: "#",           // TODO: Lichess profile URL
    chesscom: "#"           // TODO: Chess.com profile URL
  }
};

// Game viewer. Paste real games as PGN movetext (moves only) below.
// Add more games below.
const GAMES = [
  {
    title: "Aniruddha Sengupta vs Nuraqeela Callista Naura (AFM)",
    info: "World Chess Arena, result 0-1",
    pgn: "1. c4 f5 2. Nc3 e6 3. g3 Bb4 4. Qc2 Nf6 5. Bg2 O-O 6. a3 Bxc3 7. Qxc3 c6 8. d3 d6 9. Nf3 e5 10. O-O Na6 11. b4 c5 12. Bb2 Qe8 13. Nd2 f4 14. e4 Nxe4 15. dxe4 Rb8 16. gxf4 Rxf4 17. Qe3 Rxe4 18. Bxe4 Qg6+ 19. Kh1 Bh3 20. Rg1 Qxe4+ 21. f3 Qxf3+ 22. Rg2 Qxg2#"
  }
];

/* ============================ Page setup ============================ */
document.getElementById("year").textContent = new Date().getFullYear();

["worldchess-link", "worldchess-link-2"].forEach(id => {
  document.getElementById(id).href = CONFIG.links.worldchess;
});
document.querySelectorAll("[data-profile]").forEach(a => {
  a.href = CONFIG.links[a.dataset.profile] || "#";
});

/* ========================= PGN game viewer ========================= */
(function initViewer() {
  if (typeof Chess === "undefined" || typeof Chessboard === "undefined") {
    document.getElementById("board").textContent = "Board failed to load. Check your internet connection.";
    return;
  }

  const select = document.getElementById("game-select");
  const info = document.getElementById("game-info");
  const movesEl = document.getElementById("moves");
  const board = Chessboard("board", {
    position: "start",
    draggable: false,
    pieceTheme: "https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png"
  });

  let fens = [], sans = [], ply = 0;

  GAMES.forEach((g, i) => select.add(new Option(g.title, i)));

  function load(index) {
    const g = GAMES[index];
    const game = new Chess();
    if (!game.load_pgn(g.pgn)) {
      movesEl.textContent = "This game's PGN could not be read. Check the moves in script.js.";
      return;
    }
    sans = game.history();
    const replay = new Chess();
    fens = [replay.fen()];
    sans.forEach(m => { replay.move(m); fens.push(replay.fen()); });
    info.textContent = g.info;
    renderMoves();
    go(0);
  }

  function renderMoves() {
    movesEl.innerHTML = sans.map((m, i) =>
      (i % 2 === 0 ? `<span class="num">${i / 2 + 1}.</span>` : "") +
      `<span data-ply="${i + 1}">${m}</span>`).join("");
  }

  function go(n) {
    ply = Math.max(0, Math.min(fens.length - 1, n));
    board.position(fens[ply]);
    movesEl.querySelectorAll("span[data-ply]").forEach(s =>
      s.classList.toggle("active", Number(s.dataset.ply) === ply));
    const active = movesEl.querySelector(".active");
    if (active) active.scrollIntoView({ block: "nearest" });
  }

  movesEl.addEventListener("click", e => {
    if (e.target.dataset.ply) go(Number(e.target.dataset.ply));
  });
  select.addEventListener("change", () => load(select.value));
  document.getElementById("btn-start").onclick = () => go(0);
  document.getElementById("btn-prev").onclick = () => go(ply - 1);
  document.getElementById("btn-next").onclick = () => go(ply + 1);
  document.getElementById("btn-end").onclick = () => go(fens.length - 1);
  document.getElementById("btn-flip").onclick = () => board.flip();
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") go(ply + 1);
    if (e.key === "ArrowLeft") go(ply - 1);
  });
  window.addEventListener("resize", () => board.resize());

  load(0);
})();