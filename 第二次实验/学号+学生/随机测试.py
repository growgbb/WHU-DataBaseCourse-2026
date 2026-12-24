"""固定种子生成120组四属性FD，失败时输出组号及输入，成功时输出汇总。"""
import random
import 实验2算法 as alg


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def main():
    seed, total = 2026, 120
    rng = random.Random(seed)
    U = frozenset('ABCD')
    subsets = list(alg.subsets(U))
    labels = ['闭包语义核对', '候选键完整性与最小性', '最小覆盖等价性及不可约性',
              '3NF判定及全部违规依赖', '分解子关系3NF', '函数依赖保持', 'chase无损连接', 'Armstrong关系全部依赖']
    counts = dict.fromkeys(labels, 0)
    for case in range(1, total + 1):
        F = [(rng.choice(subsets), rng.choice(sorted(U))) for _ in range(rng.randrange(8))]
        try:
            # 独立语义依据：合法两行关系的相等属性集必须遵守F。
            legal = [S for S in subsets if all(not X <= S or a in S for X, a in F)]
            semantic = {X: frozenset(a for a in U if all(not X <= S or a in S for S in legal)) for X in subsets}
            require(all(alg.closure(X, F) == semantic[X] for X in subsets), labels[0])
            counts[labels[0]] += 1
            keys = [X for X in subsets if semantic[X] == U and all(semantic[X - {a}] != U for a in X)]
            require(set(keys) == set(alg.find_candidate_keys(U, F)), labels[1])
            counts[labels[1]] += 1
            G = alg.minimal_cover(F)
            require(all(alg.closure(X, G) == semantic[X] for X in subsets), labels[2])
            require(all(a not in alg.closure(X, G[:i] + G[i+1:]) for i, (X, a) in enumerate(G)), labels[2])
            require(all(a not in alg.closure(X - {b}, G) for X, a in G for b in X), labels[2])
            counts[labels[2]] += 1
            prime = set().union(*keys)
            expected_bad = {(X, a) for X in subsets if semantic[X] != U for a in semantic[X] - X - prime}
            ok, bad = alg.check_3nf(U, F)
            require(ok == (not expected_bad) and set(bad) == expected_bad, labels[3])
            counts[labels[3]] += 1
            schemas = alg.decompose_3nf(U, F)
            require(set().union(*schemas) == set(U), labels[4])
            require(all(alg.check_3nf(S, alg.project(S, F))[0] for S in schemas), labels[4])
            counts[labels[4]] += 1
            projected = [fd for S in schemas for fd in alg.project(S, F)]
            require(all(a in alg.closure(X, projected) for X, a in F), labels[5])
            counts[labels[5]] += 1
            require(alg.chase_lossless(U, F, schemas), labels[6])
            counts[labels[6]] += 1
            rows = alg.armstrong(U, F, {a: list(range(17)) for a in sorted(U)})
            require(all(alg.holds(rows, X, a) == (a in semantic[X]) for X in subsets for a in U), labels[7])
            counts[labels[7]] += 1
        except Exception:
            print(f'失败组号：{case}；随机种子：{seed}；属性集：A,B,C,D')
            for X, a in F:
                print(','.join(sorted(X)) + '->' + a)
            raise
    print('随机测试结果')
    print(f'随机种子：{seed}；属性集：A,B,C,D；测试组数：{total}')
    for label in labels:
        print(f'{label}：{counts[label]}/{total} 通过')
    print('结论：120组随机测试全部通过。')


if __name__ == '__main__':
    main()
