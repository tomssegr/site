import numpy as np
import matplotlib.pyplot as plt
from pathlib import Path



plt.rcParams.update({
    "text.usetex": True,
    "font.family": "serif"  # Optional: matches standard LaTeX Computer Modern font
})

def f(x):
    return x**3

x = np.linspace(-5,5,100)

y = f(x)

fig, ax = plt.subplots(figsize=(8,5))
ax.plot(x,y)
ax.set_xlabel(r"$x$")
plt.xticks([])
ax.set_ylabel(r"$f(x)$")
plt.yticks([])

fig.savefig(Path(__file__).resolve().parent / "fig.png", dpi=300, bbox_inches="tight")

