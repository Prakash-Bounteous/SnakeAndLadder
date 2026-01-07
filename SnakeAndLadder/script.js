const board = document.getElementById("board");
const diceBtn = document.getElementById("diceBtn");
diceBtn.addEventListener("click", rollDice);

/* CREATE BOARD */
let num = 100;
let rows = [];

for (let r = 0; r < 10; r++) {
  let row = [];
  for (let c = 0; c < 10; c++) row.push(num--);
  if (r % 2) row.reverse();
  rows.push(row);
}

rows.flat().forEach(n => {
  const d = document.createElement("div");
  d.className = "cell";
  d.id = "cell-" + n;
  d.textContent = n;
  board.appendChild(d);
});

/* SVG */
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.setAttribute("viewBox", "0 0 520 520");
board.appendChild(svg);

function center(n) {
  const c = document.getElementById("cell-" + n);
  const r = c.getBoundingClientRect();
  const b = board.getBoundingClientRect();
  return {
    x: r.left - b.left + r.width / 2,
    y: r.top - b.top + r.height / 2
  };
}

/* DRAW SNAKE */
function drawSnake(from, to, color) {
  const a = center(from);
  const b = center(to);
  const dx = (b.x - a.x) / 2;
  const dy = (b.y - a.y) / 2;

  const d = `M ${a.x} ${a.y}
             C ${a.x + dx} ${a.y - dy},
               ${b.x - dx} ${b.y + dy},
               ${b.x} ${b.y}`;

  ["", "snake-pattern"].forEach(cls => {
    const p = document.createElementNS(svg.namespaceURI, "path");
    p.setAttribute("d", d);
    p.setAttribute("stroke", color);
    p.setAttribute("class", "snake " + cls);
    svg.appendChild(p);
  });

  const h = document.createElementNS(svg.namespaceURI, "circle");
  h.setAttribute("cx", a.x);
  h.setAttribute("cy", a.y);
  h.setAttribute("r", 10);
  h.setAttribute("class", "snake-head");
  svg.appendChild(h);
}

/* DRAW LADDER */
function drawLadder(from, to) {
  const a = center(from);
  const b = center(to);
  const gap = 14;

  line(a.x - gap, a.y, b.x - gap, b.y, "ladder-rail");
  line(a.x + gap, a.y, b.x + gap, b.y, "ladder-rail");

  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    line(
      (a.x - gap) + t * ((b.x - gap) - (a.x - gap)),
      a.y + t * (b.y - a.y),
      (a.x + gap) + t * ((b.x + gap) - (a.x + gap)),
      a.y + t * (b.y - a.y),
      "ladder-rung"
    );
  }
}

function line(x1, y1, x2, y2, cls) {
  const l = document.createElementNS(svg.namespaceURI, "line");
  l.setAttribute("x1", x1);
  l.setAttribute("y1", y1);
  l.setAttribute("x2", x2);
  l.setAttribute("y2", y2);
  l.setAttribute("class", cls);
  svg.appendChild(l);
}

/* DRAW ELEMENTS */
drawSnake(99, 54, "#2ecc71");
drawSnake(70, 33, "#e84393");
drawSnake(47, 19, "#f1c40f");

drawLadder(3, 38);
drawLadder(15, 67);
drawLadder(42, 89);

/* PLAYERS */
const players = [
  { id: 1, pos: 1, finished: false, el: createPlayer("p1") },
  { id: 2, pos: 1, finished: false, el: createPlayer("p2") },
  { id: 3, pos: 1, finished: false, el: createPlayer("p3") },
  { id: 4, pos: 1, finished: false, el: createPlayer("p4") }
];

function createPlayer(cls) {
  const p = document.createElement("div");
  p.className = "player " + cls;
  board.appendChild(p);
  return p;
}

function movePlayer(p) {
  const c = center(p.pos);
  p.el.style.left = c.x + "px";
  p.el.style.top = c.y + "px";
}

players.forEach(movePlayer);

/* GAME LOGIC */
const jump = {
  99: 54, 70: 33, 47: 19,
  3: 38, 15: 67, 42: 89
};

let current = 0;
let finishedPlayers = [];

function rollDice() {
  const p = players[current];
  if (p.finished) { nextTurn(); return; }

  const dice = Math.floor(Math.random() * 6) + 1;
  p.pos = Math.min(100, p.pos + dice);

  if (jump[p.pos]) p.pos = jump[p.pos];
  movePlayer(p);

  if (p.pos === 100 && !p.finished) {
    p.finished = true;
    finishedPlayers.push(p);
    addWinner(p);
  }

  document.getElementById("turn").innerText =
    `Player ${p.id} rolled ${dice}`;

  nextTurn();
}

function nextTurn() {
  if (finishedPlayers.length === players.length) {
    document.getElementById("turn").innerText = "🎉 Game Over";
    diceBtn.disabled = true;
    return;
  }

  do {
    current = (current + 1) % players.length;
  } while (players[current].finished);

  document.getElementById("turn").innerText =
    `Player ${players[current].id} Turn`;
}

function addWinner(p) {
  const li = document.createElement("li");
  const place = finishedPlayers.length;
  const label =
    place === 1 ? "🥇 1st" :
    place === 2 ? "🥈 2nd" :
    place === 3 ? "🥉 3rd" : "4th";

  li.innerText = `Player ${p.id} - ${label}`;
  document.getElementById("winners").appendChild(li);
}
