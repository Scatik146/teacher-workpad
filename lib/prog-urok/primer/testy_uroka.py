# Решения и тесты урока-примера: слово testy() → {номер задачи: [тест, …]}


# summa: эталон задачи 1
def summa(a, b):
    return a + b


# kvadrat: эталон задачи 2
def kvadrat(n):
    return n * n


# test: одна запись теста
def test(vvod, otvet, vidno):
    return {"vvod": vvod, "otvet": str(otvet), "vidno": vidno}


# testy: тесты всех задач — вход генератора
def testy():
    return {1: [test("%d %d" % (a, b), summa(a, b), True) for a, b in [(2, 3), (10, -4)]],
            2: [test("3", kvadrat(3), True), test("100000", kvadrat(100000), False)]}
