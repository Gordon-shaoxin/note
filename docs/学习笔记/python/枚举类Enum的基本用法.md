# Python 枚举类 Enum 的基本用法

## 问题

Python 中枚举类如何使用？

## 作用

枚举类用来表示一组固定的、有名字的取值，例如任务的待开始、进行中、已完成状态。它让代码直接表达业务含义，避免到处写含义不明的数字或容易拼错的字符串。

## 定义和使用

```python
from enum import Enum

class Status(Enum):
    PENDING = 1  # 待开始
    RUNNING = 2  # 进行中
    DONE = 3     # 已完成

status = Status.RUNNING

if status == Status.RUNNING:
    print("任务正在执行")
```

PENDING、RUNNING、DONE 是枚举成员。定义它们不是定义方法，所以不涉及 self；基本枚举不需要自己编写 __init__。

## 成员、名字和数值

```python
print(status)       # Status.RUNNING：枚举成员
print(status.name)  # RUNNING：名字，字符串
print(status.value) # 2：这里设定的值，整数

print(isinstance(status, Status))  # True
print(status == Status.RUNNING)   # True
print(status == 2)                # False
print(status.value == 2)          # True
```

普通 Enum 的成员本身是枚举对象，不是它对应的原始值。value 不一定是整数，也可以是字符串，例如 RED = "red"。

## 根据名称或值查找成员

```python
print(Status.RUNNING)     # Status.RUNNING：直接用成员名
print(Status["RUNNING"]) # Status.RUNNING：用名字字符串查找
print(Status(2))          # Status.RUNNING：用值查找
```

Status(2) 查找已有成员，不是任意创建一个新的状态。Status(99) 没有对应成员时抛 ValueError；Status["UNKNOWN"] 找不到名字时抛 KeyError。

## 遍历

```python
for item in Status:
    print(item.name, item.value)

# PENDING 1
# RUNNING 2
# DONE 3
```

## 自动生成数值

如果只关心成员代表什么，不关心具体数字，可以让 auto() 分配值。下面是替代前面定义的写法：

```python
from enum import Enum, auto

class Status(Enum):
    PENDING = auto()
    RUNNING = auto()
    DONE = auto()
```

对于这样没有自定义自动取值规则的普通 Enum，三个值依次是 1、2、3。若值要保存到文件、数据库或用于接口，并要求长期稳定，可显式指定值。

## 常见选择

例如原本写 status = 2、if status == 2，使用枚举后改成 status = Status.RUNNING、if status == Status.RUNNING，含义更清楚。

枚举适合任务状态、方向、颜色、角色等有限选项。任意姓名、任意年龄这类开放的数据通常不适合用枚举。Enum 不会自动禁止普通变量被重新赋成其他类型。

Enum 枚举类与 enumerate() 不同：前者定义命名的固定选项，后者用于遍历时同时取得序号和元素。

## 核对

已在本机 Python 中运行示例，确认成员的 name/value、与整数的比较、按值和名称查找、遍历、缺失值的 ValueError，以及默认 auto() 的取值。
