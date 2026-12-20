# 对象的 __repr__ 与 __str__

## 问题

__repr__ 方法有什么用？它与 __str__ 有什么区别？

## 答案

__repr__ 是特殊实例方法，用于定义对象便于识别、检查和调试的字符串表示。调用 repr(obj)、在交互环境直接查看对象，以及显示列表等容器中的元素时，通常会用到它。

如果没有定制表示，普通自定义对象常显示为类似 <__main__.Card object at 0x...> 的形式，难以直接看出内部信息。通过 __repr__ 可以让对象的类型和关键属性显示出来。

## 扑克牌示例

下面为了集中说明字符串表示，花色直接用字符串，不依赖此前示例中尚未给出的 Suite 枚举定义。

```python
class Card:
    def __init__(self, suite, face):
        self.suite = suite
        self.face = face

    def __repr__(self):
        return f"Card(suite={self.suite!r}, face={self.face})"

    def __str__(self):
        return f"{self.suite}{self.face}"

card = Card("红桃", 1)

print(card)
# 红桃1

print(repr(card))
# Card(suite='红桃', face=1)

print([card])
# [Card(suite='红桃', face=1)]
```

f-string 中的 !r 表示先取该值的 repr 表示；对这里的花色字符串，会保留引号。

## 触发方式与区别

| 操作 | 通常采用的表示 |
| --- | --- |
| repr(card) | __repr__ |
| str(card)、print(card) | __str__；未自定义 __str__ 时默认回退到 __repr__ |
| print([card]) | 列表显示各元素时使用元素的 __repr__ |
| 标准交互环境直接输入 card | 通常显示 repr(card)；Notebook 等环境还可能提供其他富显示机制 |

__str__ 通常面向直接阅读，强调简洁友好；__repr__ 通常面向程序检查与调试，强调清楚地识别对象及关键状态。

只定义 __repr__、不定义 __str__ 时，print(card) 通常也会采用 __repr__ 的结果。但只定义 __str__ 并不能改善列表中元素的 repr 显示。

这对扑克牌列表尤其有用：列表中的每个 Card 都能显示花色和点数，而不是一串默认对象表示。

## 写法注意

__repr__ 与 __str__ 都需要返回 str，不是在里面用 print 代替 return。通常调用 repr(card) 而不是直接调用 card.__repr__()。

## 核对

已运行示例，确认 print(card)、print(repr(card))、print([card]) 的不同输出，以及只定义 __repr__ 时 str() 的默认回退行为。

## 追问：为什么列表显示元素时会自动调用 __repr__？

是自动调用的。这是 Python 内置列表构造自身字符串表示时的规则，不需要手动遍历并调用每个元素的方法。

以 print([card]) 为例，可以这样理解调用过程：

```text
print([card])
    ↓
取得整个列表的字符串表示
    ↓
列表内部取得元素的 repr(card)
    ↓
触发 Card.__repr__(card)
    ↓
把元素表示放入 [...] 中，再由 print 输出
```

要区分责任：print 请求列表提供字符串表示；列表在构造表示时使用每个元素的 repr。并不是 print 对任何对象都直接调用 __repr__。

```python
class Demo:
    def __str__(self):
        return "STR"

    def __repr__(self):
        return "REPR"

obj = Demo()
print(obj)    # STR：直接打印对象，用 __str__
print([obj])  # [REPR]：打印列表，列表中的元素用 __repr__
```

这种选择适合检查容器内容。例如：

```python
print(["123", 123])
# ['123', 123]
```

字符串的 repr 保留了引号，因此能区分字符串 "123" 与整数 123。如果都使用字符串的 str 显示形式，就容易把两者混淆。

__repr__ 是 Python 约定的特殊方法名。定义它，就是告诉 Python 在请求这个对象的 repr 表示时采用什么规则；定义一个普通的 show_info 方法则不会获得这种自动触发机制。

把对象放入列表这一步本身不会调用它的 __repr__：cards = [card] 只是保存对象引用。通常要在打印列表、调用 repr(cards)、或在交互环境显示列表时，才会请求这些表示。
