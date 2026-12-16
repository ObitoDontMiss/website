#!/bin/sh
# Bundles icons3d.js with three.js into img/3d-free single file. Needs ~/motion-lab/remotion (three 0.171, esbuild).
cd "$(dirname "$0")" && L="$HOME/motion-lab/remotion/node_modules"
NODE_PATH="$L" "$L/.bin/esbuild" icons3d.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile=../../icons3d.js
