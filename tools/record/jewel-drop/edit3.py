D = '/home/user/TinyCrownGames.github.io/prototypes/jewel-drop/'


def edit(p, rs):
    s = open(p).read()
    for a, b in rs:
        assert s.count(a) == 1, (a, s.count(a))
        s = s.replace(a, b)
    open(p, 'w').write(s)


edit(D + 'main.js', [
    ("const kick = [[-120, -560], [70, -830], [190, -640]];",
     "const kick = wide.matches ? [[-120, -560], [70, -830], [190, -640]] : [[-150, -620], [-40, -840], [170, -600]];"),
])
edit(D + 'style.css', [
    ("height:42.5vw;min-height:520px", "height:41vw;min-height:520px"),
    (".card-game .lead{max-width:21em;", ".card-game .lead{font-size:clamp(17px,1.42vw,25px);max-width:22em;"),
])
