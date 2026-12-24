"""Run python train.py in this folder to rebuild both browser models.
Digits from UCI via sklearn, https://doi.org/10.24432/C50P49
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
The sensor examples are simulated and have no operational use.
"""
import json
from pathlib import Path
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import confusion_matrix

predictions = []

def train(x,y,hidden):
    a,b,c,d=train_test_split(x,y,test_size=.2,random_state=42,stratify=y)
    net=MLPClassifier(hidden_layer_sizes=(hidden,),random_state=42,max_iter=1400).fit(a,c)
    predicted=net.predict(b)
    predictions.append(predicted.tolist())
    cm=confusion_matrix(d,predicted)
    print('Train',len(a),'Test',len(d),'Correct',int(cm.trace()),'Accuracy',cm.trace()/len(d))
    errors=np.flatnonzero(predicted!=d)
    examples=[int(np.flatnonzero(d==i)[0]) for i in np.unique(y)]+errors.tolist()
    return dict(train=len(a),test=len(d),correct=int(cm.trace()),matrix=cm.tolist(),
        weights=[m.round(9).tolist() for m in net.coefs_],
        bias=[v.round(9).tolist() for v in net.intercepts_],
        cases=[[b[i].tolist(),int(d[i]),int(predicted[i])] for i in examples])

pixels,labels=load_digits(return_X_y=True)
ink=train(pixels/16,labels,40)
# Each row represents a separate simulated motor at a different load.
rng=np.random.default_rng(42)
fault=np.repeat(np.arange(3),800)
load=rng.uniform(.15,1,len(fault))
temp=39+28*load+np.choose(fault,[0,20,5])+rng.normal(0,5,len(fault))
vibration=.7+2.6*load+np.choose(fault,[0,.6,3.8])+rng.normal(0,.95,len(fault))
motors=train(np.column_stack([load,temp/100,vibration/10]),fault,16)
Path('models.js').write_text('const models='+json.dumps(dict(ink=ink,helios=motors),separators=(',',':'))+';\n')
