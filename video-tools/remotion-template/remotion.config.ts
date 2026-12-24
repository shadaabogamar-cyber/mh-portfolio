import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

// Use the preinstalled headless shell in the cloud container; elsewhere Remotion downloads its own.
const shell = '/opt/pw-browsers/chromium_headless_shell';
if (existsSync(shell)) {
  Config.setBrowserExecutable(shell);
}
