ffmpeg -v error -y -ss 0.3 -i phone.mp4 -vf "fps=1.3,scale=260:-1,tile=8x3:padding=6:color=white" -frames:v 1 phone-sheet.png
ffmpeg -v error -y -ss 0.3 -i desk.mp4 -vf "fps=1.3,scale=620:-1,tile=3x8:padding=6:color=white" -frames:v 1 desk-sheet.png
ffmpeg -v error -y -i st-320.png -i st-768.png -i st-844.png -i st-1280.png -filter_complex "[0]scale=-1:560[a];[1]scale=-1:560[b];[2]scale=-1:300,pad=iw:560[c];[3]scale=-1:400,pad=iw:560[d];[a][b][c][d]hstack=4" st.png
