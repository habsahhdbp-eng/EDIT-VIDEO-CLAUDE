ffmpeg -v error -y -f concat -safe 0 -i l.txt -i mix.wav -c:v libx264 -preset fast -crf 25 -maxrate 3500k -bufsize 7000k -pix_fmt yuv420p -g 15 -movflags +faststart -c:a aac -b:a 160k site/cut.mp4
