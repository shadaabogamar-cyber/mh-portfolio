"""save_aep.py SOURCE.aep TARGET.aep -> opens the project in After Effects and saves it at its real home, so its links to the pictures and sounds stay right when the whole folder moves to another computer.
save_aep.py --check FILE.aep -> lists missing files."""
import sys, os, re, subprocess, tools
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
def go(src, dst=None):
    T = tools.tmp(); L = T + 'save.log'; J = T + 'save.jsx'; q = lambda p: os.path.abspath(p).replace('\\', '/')
    if os.path.exists(L): os.remove(L)
    js = 'app.beginSuppressDialogs();var o=[],m=0;try{app.open(new File("%s"));for(var i=1;i<=app.project.numItems;i++){var t=app.project.item(i);if(t instanceof FootageItem&&t.footageMissing){m++;o.push(t.name);}}%so.unshift("items "+app.project.numItems+" missing "+m);}catch(e){o.push("ERR "+e);}var f=new File("%s");f.encoding="UTF-8";f.open("w");f.write(o.join("\\n"));f.close();app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);app.quit();' % (q(src), 'app.project.save(new File("%s"));' % q(dst) if dst else '', L)
    open(J, 'w', encoding='ascii').write(re.sub(r'[^\x00-\x7f]', lambda m: '\\u%04x' % ord(m[0]), js)); subprocess.run(tools.run_jsx(J), timeout=200, capture_output=True); return open(L, encoding='utf8').read() if os.path.exists(L) else 'After Effects gave no answer'
if __name__ == '__main__': print(go(sys.argv[2]) if sys.argv[1] == '--check' else go(sys.argv[1], sys.argv[2]))
