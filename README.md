# Neural Lab
[Ink / 08](https://ali-hassan-ai.wolfdutch671.chatgpt.site/lab.html?ink) · [HELIOS](https://ali-hassan-ai.wolfdutch671.chatgpt.site/lab.html?helios) · [Portfolio](https://ali-hassan-ai.wolfdutch671.chatgpt.site/)

Train in Python, export weights and biases, then inspect predictions directly in a browser. Both classifiers use one hidden ReLU layer and a softmax output. Open index.html?ink or index.html?helios on a local server.

| Model | Training rows | Correct on test split | What can go wrong |
| --- | ---: | ---: | --- |
| Ink / 08 | 1,437 | 354 / 360 | Mouse drawings differ from the training images |
| HELIOS | 1,920 | 466 / 480 | Simulated readings omit real sensor drift |

## Verify the export
Use Python 3.12 and Node 22 in a fresh virtual environment.

    python -m pip install -r requirements.txt
    python parity.py
    node verify.js
    python -m http.server 8000 --bind 127.0.0.1

[parity.py](parity.py) refits the networks in a temporary directory, then checks the shipped browser predictions on all 840 held-out rows. This checks implementation agreement separately from predictive accuracy. Run python train.py to replace the shipped parameters. The stratified split uses seed 42. The hidden layers have 40 and 16 neurons respectively.

Digit images adapted from E. Alpaydin and C. Kaynak, [UCI Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via sklearn.load_digits. The subset was split again. HELIOS uses generated data only and cannot guide real equipment operation. AI-assisted educational project.
