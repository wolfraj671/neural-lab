"""Refit the models in isolation and verify the shipped JS on every test row."""
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
from contextlib import chdir
from unittest.mock import patch
import sklearn.model_selection as selection

root = Path(__file__).resolve().parent
split = selection.train_test_split
held_out = []


def capture(*args, **kwargs):
    parts = split(*args, **kwargs)
    held_out.append(parts[1].tolist())
    return parts


with tempfile.TemporaryDirectory() as work, chdir(work):
    with patch.object(selection, "train_test_split", capture):
        state = runpy.run_path(str(root / "train.py"))

# Compare actual sklearn class predictions with the browser implementation.
program = """
const fs = require('node:fs');
const {models,predict} = new Function(fs.readFileSync('models.js','utf8') +
    fs.readFileSync('inference.js','utf8') + ';return {models,predict}')();
const sets = JSON.parse(fs.readFileSync(0,'utf8'));
for (const [name, rows, expected] of sets) {
  if(rows.length !== models[name].test || expected.length !== rows.length)
    throw Error(name+' split changed');
  rows.forEach((row,i)=>{
    const p = predict(models[name], row);
    if(!p.every(Number.isFinite) || Math.abs(p.reduce((a,b)=>a+b)-1)>1e-8 ||
       p.indexOf(Math.max(...p)) !== expected[i]) throw Error(name+' mismatch at '+i);
  });
  console.log(name, rows.length, 'predictions agree');
}
"""
sets = [[name, rows, state["predictions"][i]]
        for i, (name, rows) in enumerate(zip(("ink", "helios"), held_out, strict=True))]
subprocess.run(["node", "-e", program], input=json.dumps(sets), text=True, cwd=root, check=True)
