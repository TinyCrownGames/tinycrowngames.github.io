export NODE_PATH=$(npm root -g); O=/home/user/TinyCrownGames.github.io/prototypes/royal-deck; K=${K:-2.5}; export K
for m in "$@"; do node rec.js $m || exit 1; f=$(node -p "require('./$m.json').f"); L=$(node -p "(require('./$m.json').lead+0.1)/$K")
ffmpeg -v error -y -i $f -vf "setpts=PTS/$K,hqdn3d=2:3:4:5,fps=30,trim=start=$L,setpts=PTS-STARTPTS" -an -c:v libx264 -preset veryslow -pix_fmt yuv420p -crf 24 -movflags +faststart -r 30 $O/royal-deck-$m.mp4
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration,size -of compact $O/royal-deck-$m.mp4
echo "src unique $(ffmpeg -i $f -vf mpdecimate -f null - 2>&1 | grep -o 'frame= *[0-9]*'|tail -1)"
if [ $m = phone ]; then v="fps=1,scale=250:-1,tile=9x2"; else v="fps=1,scale=640:-1,tile=4x5"; fi
ffmpeg -v error -y -i $O/royal-deck-$m.mp4 -vf "$v" -frames:v 1 $m-sheet.png; done
