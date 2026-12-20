# 哪些对象可以用于 with 上下文管理

## 问题

不是所有对象都能放进 with。哪些能放，哪些不能放？

## 判断规则

普通同步 with 要求上下文管理器对象的类型实现或继承 __enter__ 和 __exit__ 协议。进入代码块时调用 __enter__，离开代码块时调用 __exit__。as 后的变量接收 __enter__ 的返回值。

with 不会统一对所有对象调用 close；文件对象的 __exit__ 会负责关闭文件，锁的 __exit__ 则释放锁。对象只有一个 close 方法，并不足以直接用于 with。

## 可以直接使用的对象

| 对象来源 | 退出代码块时的行为 |
| --- | --- |
| open(...) 返回的文件对象 | 关闭文件 |
| io.StringIO(...) 返回的内存文本流 | 关闭流 |
| threading.Lock() 返回的锁 | 释放进入时获取的锁 |
| tempfile.TemporaryDirectory() 返回的临时目录管理器 | 清理临时目录 |
| 实现上下文管理协议的自定义类实例 | 执行自定义 __exit__ 逻辑 |

文件示例，假设 data.txt 已存在：

```python
with open("data.txt", "r", encoding="utf-8") as f:
    text = f.read()

print(f.closed)  # True
```

内存文本流无需准备磁盘文件：

```python
from io import StringIO

with StringIO("hello") as f:
    print(f.read())  # hello

print(f.closed)  # True
```

## 不能直接使用的常见对象

普通整数、字符串、列表、字典、Path 路径对象，以及没有实现或继承上下文管理协议的普通自定义对象，不能直接充当 with 管理器。

```python
with [1, 2, 3] as numbers:
    print(numbers)
# TypeError：list 不支持上下文管理器协议
```

```python
class Student:
    pass

with Student() as stu:
    pass
# TypeError
```

这里强调是类型不支持协议，而不是所有自定义类都不能用。

Path("data.txt") 是路径对象，不能直接用；Path("data.txt").open(...) 返回文件对象，可以用：

```python
from pathlib import Path

with Path("data.txt").open("r", encoding="utf-8") as f:
    text = f.read()
```

## 自定义一个可用的对象

```python
class Demo:
    def __enter__(self):
        print("进入代码块")
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print("退出代码块")

with Demo() as obj:
    print("执行里面的代码")
```

输出：进入代码块、执行里面的代码、退出代码块，分别占一行。

在 __enter__ 成功后，代码块正常结束或因异常离开，都会调用 __exit__。上面的 __exit__ 默认返回 None，不会吞掉代码块内的异常。

## 核对

已运行最小示例：StringIO 在退出后关闭；锁在退出后释放；TemporaryDirectory 在退出后删除；int、str、list、dict、Path 和普通 Student 实例直接用于 with 均抛 TypeError；自定义管理器在代码块抛 ValueError 时仍执行 __exit__，异常随后继续传播。
