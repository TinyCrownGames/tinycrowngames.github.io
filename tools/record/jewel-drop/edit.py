D = '/home/user/TinyCrownGames.github.io/prototypes/jewel-drop/'


def edit(p, rs):
    s = open(p).read()
    for a, b in rs:
        assert s.count(a) == 1, (a, s.count(a))
        s = s.replace(a, b)
    open(p, 'w').write(s)


edit(D + 'main.js', [
    ("$$('.rise,.fade').forEach(el => io.observe(el));",
     "$$('.rise,.fade').forEach(el => { if (!el.closest('.game-copy')) io.observe(el); });\n"
     "    io.observe($('.game-copy'));                        // title, line and buttons arrive together"),
    ("Math.exp(-1.15 * dt)", "Math.exp(-1.9 * dt)"),
    ("      if (s.land) dip(p.card, s.land);\n      if (s.seat) seated(p.card);",
     "      if (s.land) { dip(p.card, s.land); if (p.notch) seated(p.card); }"),
    (" segs.at(-1).seat = true;", ""),
    ("{ mode = 'rest'; swapHint(); }", "mode = 'rest';"),
    ("mode = 'drop'; acc = 0; wake();\n    };",
     "mode = 'drop'; acc = 0; wake();\n      setTimeout(() => swapHint(), 1700);\n    };"),
])
edit(D + 'index.html', [
    ('tablets. 75 levels', 'tablets. 75&nbsp;levels'),
    ('<path pathLength="100" d="M9',
     '<path class="ghost" d="M9 35 L6 14 L17 23 L24 9 L31 23 L42 14 L39 35 Z"/>\n'
     '        <path class="line-in" pathLength="100" d="M9'),
])
edit(D + 'style.css', [
    (".js .next-crown path{stroke-dasharray", ".next-crown .ghost{opacity:.2}\n.js .next-crown .line-in{stroke-dasharray"),
    (".js .next-crown.on path", ".js .next-crown.on .line-in"),
    (".js .next-crown path{stroke-dashoffset:0}", ".js .next-crown .line-in{stroke-dashoffset:0}"),
    (".js .next-crown circle{opacity:0;", ".js .next-crown circle{opacity:.2;"),
    ("h1,h2,.slot-label{font", "h1,h2,.slot-label,.mega-text{word-spacing:.07em}\nh1,h2,.slot-label{font"),
])
edit('/tmp/claude-0/s/903004795113/scratchpad/proto-b/rec.js', [("H*.4:H*.31", "H*.4:H*.27")])
