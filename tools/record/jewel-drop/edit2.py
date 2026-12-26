D = '/home/user/TinyCrownGames.github.io/prototypes/jewel-drop/'


def edit(p, rs):
    s = open(p).read()
    for a, b in rs:
        assert s.count(a) == 1, (a, s.count(a))
        s = s.replace(a, b)
    open(p, 'w').write(s)


edit(D + 'main.js', [
    ("q.vx += k * nx; q.vy += k * ny; }\n",
     "q.vx += k * nx; q.vy += k * ny; }\n"
     "      if (Math.abs(nx) < .35) {                         // never balance one jewel on another\n"
     "        const low = dy > 0 ? q : p, high = low === q ? p : q, away = Math.sign(low.x - W / 2) || 1;\n"
     "        low.vx -= away * 900 * dt; high.vx += away * 300 * dt;\n"
     "      }\n"),
])
edit(D + 'style.css', [
    ("height:41.5vw;min-height:520px", "grid-template-rows:100%;height:42.5vw;min-height:520px"),
])
