for n in desktop phone; do d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 crown-window-$n.mp4)
[ $n = desktop ] && t="scale=640:-1,tile=4x5:padding=4" || t="scale=270:-1,tile=8x3:padding=4"; k=20; [ $n = phone ] && k=24
ffmpeg -v error -y -i crown-window-$n.mp4 -vf "fps=$k/$d,$t" -frames:v 1 v-$n.png; done
