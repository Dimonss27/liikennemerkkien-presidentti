#!/bin/bash
set -e
python3 sound.py
ffmpeg -y -v error -i silent.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart 7_nopeutta.mp4
echo "Готово: 7_nopeutta.mp4"
