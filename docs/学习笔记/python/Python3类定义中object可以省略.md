# Python 3 类定义中 object 可以省略

## 问题

Triangle 三角形类写成 class Triangle(object): 可以运行，为什么去掉 object 后报错？

## 已确认的规则

Python 3 中，下面三种定义在未指定其他基类时等价，都默认继承内置的 object 类：

```python
class Triangle(object):
    pass

class Triangle:
    pass

class Triangle():
    pass
```

推荐省略时直接写 class Triangle:，保留英文冒号，类内部代码按原来的层级缩进。括号中的 object 表示父类（基类），不是创建三角形时传入的参数，也不是 __init__ 的参数。

Triangle(3, 4, 5) 中的三个数则交给初始化方法 __init__(self, a, b, c)。能否正常初始化与是否显式写出 object 无关。

## 本次实际核对

在本机 Python 3.13.12 中，用提问中的 __init__、静态方法 is_valid、perimeter 和 area 方法执行最小复现，仅替换类定义的第一行。三种写法全部运行成功，三边为 3、4、5 时，周长均为 12，面积均为 6.0，__bases__ 均为 (object,)。

## 尚未确定的原因

没有获得用户实际修改后的类定义和完整 Traceback，因此无法确定用户本地报错的原因，也不能声称已复现或修复。需要结合完整异常和报错行判断，不能把 Python 3 报错归因为“类定义必须写 object”。

## 补充：收到 TypeError: Triangle() takes no arguments 后的分析

用户提供的 Notebook Traceback 显示：Triangle.is_valid(3, 4, 5) 成功，执行 Triangle(3, 4, 5) 时抛出 TypeError: Triangle() takes no arguments。

在本题普通自定义类的语境下，这通常说明当前生效的 Triangle 没有正确安装接收 a、b、c 的 __init__，而使用了 object 的默认初始化机制；这与是否显式继承 object 无关。用户最初贴出的 __init__(self, a, b, c) 写法正确，因此报错时内存中的类可能与最初贴出的代码不同；尚未直接检查用户内核中的类，不能确认具体是哪次编辑或执行导致的。

已做最小复现：定义一个只有静态方法 is_valid、没有 __init__ 的 Triangle，会得到完全相同的异常；在省略 object 的 Triangle 中加上正确的 __init__ 后，可成功得到周长 12、面积 6.0。

建议按顺序检查：

1. 在 Notebook 中重新执行包含整个 Triangle 定义的单元格，再执行调用单元格。编辑单元格不会自动更新内存中的类。
2. 确认初始化方法精确拼写为 __init__，前后各两个下划线，首参数为 self，后接 a、b、c。
3. 确认 def __init__ 缩进在 class Triangle 内，与其他方法定义同级。
4. 检查后续是否又定义了同名 Triangle。即使只运行 class Triangle: pass，也会用一个新的空类覆盖原类。

对于本题的直接 object 子类，可在调用前检查：

```python
print(Triangle.__init__ is object.__init__)
```

True 表明当前类的初始化方法就是 object 的默认初始化方法；正确执行题目中完整类定义后应为 False。False 本身不保证初始化参数一定正确，还需要检查具体方法定义。

is_valid 是静态方法，能调用它并不代表 __init__ 正确，因为调用静态方法无需先创建 Triangle 实例。

## 补充核对：用户实际贴出的 Triangle 定义

用户随后提供了省略 object 的完整 Triangle 类：__init__(self,a,b,c) 正确拼写并位于类内部；is_valid 用 @staticmethod 修饰；perimeter、area 与 __init__ 同级缩进。

按这份代码原有的两空格层级缩进在 Python 3.13.12 中直接执行，结果为：

```text
Triangle.is_valid(3, 4, 5) -> True
Triangle(3, 4, 5).perimeter() -> 12
Triangle(3, 4, 5).area() -> 6.0
Triangle.__init__ is object.__init__ -> False
```

这份定义本身可以正常接收三条边，不需要添加 object。两空格缩进在层级一致时也是合法的，通常推荐四空格，但不是这次异常的原因。

Notebook 中建议先重新执行这个完整类定义所在的单元格，再执行实例化与计算单元格；必要时把完整类定义和测试调用放在同一个单元格依次执行，以确认使用的是刚定义的类。尚未访问用户实际运行内核，因此不声称已经确认此前执行状态或已修复用户内核。
