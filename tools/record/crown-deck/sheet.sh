# file start dur fps width cols rows out
/usr/local/bin/ffmpeg -v error -y -ss $2 -t $3 -i $1 -vf "fps=$4,scale=$5:-1,tile=$6x$7" -frames:v 1 $8
