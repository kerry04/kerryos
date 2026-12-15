#!/bin/bash
# Execute after authoring in UE. Never substitute a different renderer.
set -eu
: "${UE_EDITOR:?Set UE_EDITOR to the installed UnrealEditor executable}"
: "${PROJECT:?Set PROJECT to the absolute .uproject file}"
test -x "$UE_EDITOR" && test -f "$PROJECT" || exit 2
"$UE_EDITOR" "$PROJECT" /Game/AfterHours/Room -game -LevelSequence=/Game/AfterHours/Arrival.Arrival -MoviePipelineConfig=/Game/AfterHours/Review.Review -windowed -ResX=1920 -ResY=1080 -unattended -stdout -FullStdOutLogOutput -abslog="$PWD/review/Unreal.log"
