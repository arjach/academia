#!/bin/sh
# Pone la música original debajo de un reel ya renderizado.
# Uso: sh mezclar.sh R04 energia
set -e
id=$1; tema=$2
dir=$(dirname "$0")
v="$dir/../../public/redes/$id.mp4"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v")
fin=$(echo "$dur - 1.5" | bc)
ffmpeg -y -loglevel error -i "$v" -i "$dir/$tema.m4a" -map 0:v -map 1:a -c:v copy \
  -af "volume=0.8,afade=t=out:st=$fin:d=1.5" -c:a aac -b:a 160k -shortest "$v.tmp.mp4"
mv "$v.tmp.mp4" "$v"
echo "✓ $id + $tema"
