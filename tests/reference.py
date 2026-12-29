# Compares clock.js with the equations of the open package "circadian" (Arcascope, MIT licence).
# usage: python tests/reference.py path/to/circadian/models.py   (the file is not part of this repository)
import sys, re, json, subprocess, pathlib
import numpy as np
src = pathlib.Path(sys.argv[1]).read_text(encoding='utf8')
LIGHT = lambda t: 3600.0 if (t % 24) < 0.25 else (0.0 if 8.5 <= (t % 24) < 15.5 else 120.0)
NAMES = {'Hannay19': 'hannay', 'Hannay19TP': 'two', 'Forger99': 'forger', 'Jewett99': 'jewett'}
worst = 0
for name, key in NAMES.items():
    body = re.search(r'@patch_to\(' + name + r'\)\n(def derv\(self,.*?return dydt)', src, re.S).group(1)
    par = re.search(r'class ' + name + r'\(CircadianModel\):.*?default_params = (\{.*?\})', src, re.S).group(1)
    start = re.search(r'class ' + name + r'\(CircadianModel\):.*?default_initial_condition = np\.array\((\[.*?\])\)', src, re.S).group(1)
    space = {'np': np}
    exec(body, space)
    me = type('M', (), eval(par))()
    s, dt, T = np.array(eval(start), float), 1 / 60, 240
    for i in range(T * 60):
        t = i * dt
        f = lambda y, u: space['derv'](me, u, y, LIGHT(u))
        k1 = f(s, t + 1e-6); k2 = f(s + dt / 2 * k1, t + dt / 2); k3 = f(s + dt / 2 * k2, t + dt / 2); k4 = f(s + dt * k3, t + dt - 1e-6)
        s = s + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    js = "const C=require('./clock.js');const L=t=>(t%24)<0.25?3600:((t%24)>=8.5&&(t%24)<15.5?0:120);console.log(JSON.stringify(C.run({model:C." + key + ",light:L,to:240,dt:1/60}).state))"
    mine = np.array(json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, cwd=pathlib.Path(__file__).parent.parent).stdout))
    d = float(np.max(np.abs(mine - s))); worst = max(worst, d)
    print(name.ljust(11), 'largest difference after 10 days', f'{d:.1e}')
sys.exit(worst > 1e-6)
