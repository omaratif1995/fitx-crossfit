# bash run.sh <out folder> <card names or all> [quick]   (needs Blender 5.3 with the MPFB add-on, see README.md)
B="${BLENDER:-$HOME/Tools/blender-5.3.1-windows-x64/blender.exe}"; export BLENDER_USER_RESOURCES="${BLENDER_USER_RESOURCES:-$(cygpath -m "$HOME/Tools/blender-human-profile" 2>/dev/null || echo "$HOME/Tools/blender-human-profile")}"
"$B" -b --python "$(cygpath -m "$(dirname "$0")/draw.py" 2>/dev/null || echo "$(dirname "$0")/draw.py")" -- "$@" 2>&1 | grep -E -A9 "^DONE|REACH|FLOOR|Traceback|Error" | grep -vE "Saved:|^Fra:|^--$|^CARD|Time:|^Blender|^OBJ|^$" 
