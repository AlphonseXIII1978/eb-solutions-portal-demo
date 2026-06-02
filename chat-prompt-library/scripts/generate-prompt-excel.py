#!/usr/bin/env python3
"""Legacy entry point — delegates to rebuild-chat-prompt-library.py (v3.0, 49 scenarios)."""

import subprocess
import sys
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent / "rebuild-chat-prompt-library.py"

if __name__ == "__main__":
    sys.exit(subprocess.call([sys.executable, str(SCRIPT)]))
