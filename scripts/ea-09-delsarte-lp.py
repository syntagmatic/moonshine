"""Delsarte's linear-programming bound on kissing numbers, solved numerically.

Exceptional Atlas part 9 (docs/exceptional-atlas/09-packing-and-leech.html) plots
these optima as the upper curve of its kissing-bounds figure.

For unit vectors in R^n with pairwise inner products <= 1/2, write
f(t) = sum_k c_k G_k(t) with G_k the Gegenbauer polynomial for R^n scaled so that
G_k(1) = 1. If c_0 = 1, c_k >= 0 and f(t) <= 0 on [-1, 1/2], the number of vectors
is at most f(1) = sum_k c_k. This script minimises f(1) over polynomials of degree
<= D, imposing f <= 0 on a fine grid of [-1, 1/2]. A grid makes the constraint
slightly weaker than the true one, so a value can only come out a hair low; the
printed values are stable to the shown precision when D or the grid grows.

Dimension 1 is left out (the sphere is two points, and the kissing number 2 is
trivial). The page embeds the D = 60 column rounded to two decimals.

Usage: python3 scripts/ea-09-delsarte-lp.py  (needs numpy and scipy)
"""
import numpy as np
from scipy.optimize import linprog
from scipy.special import eval_chebyt, eval_gegenbauer, eval_legendre


def gegenbauer_table(n, degree, t):
    """Rows k = 0..degree of G_k(t), normalised so G_k(1) = 1."""
    rows = []
    for k in range(degree + 1):
        if n == 2:
            rows.append(eval_chebyt(k, t))
        elif n == 3:
            rows.append(eval_legendre(k, t))
        else:
            a = (n - 2) / 2
            rows.append(eval_gegenbauer(k, a, t) / eval_gegenbauer(k, a, 1.0))
    return np.array(rows)


def delsarte(n, degree=30, points=20000):
    t = np.linspace(-1.0, 0.5, points)
    G = gegenbauer_table(n, degree, t)  # (degree+1) x points
    # variables c_1..c_D >= 0; constraint 1 + sum_k c_k G_k(t) <= 0 on the grid
    A = G[1:].T
    b = -G[0]
    cost = np.ones(degree)
    res = linprog(cost, A_ub=A, b_ub=b, bounds=[(0, None)] * degree, method="highs")
    if not res.success:
        return None
    return 1.0 + res.fun


if __name__ == "__main__":
    dims = range(2, 25)
    print("dim  D=30        D=60")
    for n in dims:
        lo = delsarte(n, 30)
        hi = delsarte(n, 60, 40000)
        print(f"{n:3d}  {lo:12.4f}  {hi:12.4f}")
