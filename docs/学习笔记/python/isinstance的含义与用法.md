# isinstance 的含义与用法

## 问题

Python 中 isinstance 是什么意思，怎么用？

## 基本含义与语法

isinstance 是内置函数，用来判断一个对象是否是指定类或其子类的实例，返回 True 或 False。

```python
isinstance(对象, 类型)
```

第二个参数通常写类型或类本身，如 int、str、Student，不是类型名称字符串，也不是一个实例。

```python
print(isinstance(10, int))        # True
print(isinstance("hello", str))   # True
print(isinstance([1, 2], list))   # True
print(isinstance(10, str))        # False
print(isinstance("123", int))     # False：检查类型，不会转换内容
```

## 继承关系也会判断为真

沿用前面抽象类示例中的 Rectangle(Shape)，其中 Rectangle 已实现 area，且初始化方法接收 width、height：

```python
rect = Rectangle(3, 4)
print(isinstance(rect, Rectangle))  # True
print(isinstance(rect, Shape))      # True
```

矩形既是 Rectangle 的实例，也是 Shape 的子类实例。

## 与 type 的区别

```python
print(type(rect) is Rectangle)  # True
print(type(rect) is Shape)      # False
print(isinstance(rect, Shape))  # True
```

type(obj) 返回对象的实际类型；type(obj) is SomeClass 判断实际类型是否恰好为该类。isinstance(obj, SomeClass) 也接受该类的子类实例。一般检查对象是否属于某个类体系时使用 isinstance。

## 一次判断多种类型

用元组列出允许的类型，属于其中任意一种就返回 True：

```python
print(isinstance(3.5, (int, float)))  # True
print(isinstance("3.5", (int, float)))  # False

value = 3.5
if isinstance(value, (int, float)):
    print("这是整数或浮点数")
```

不要把三参数 isinstance(value, int, float) 当作此语法；多种类型放在第二个参数的元组中。

## 一个继承细节

bool 是 int 的子类，因此 isinstance(True, int) 为 True，而 type(True) is int 为 False。若业务要求实际类型恰好是 int，可用 type(value) is int；通常不需要为此给每段代码增加判断。

## 核对

已运行最小示例，确认内置类型检查、多种类型检查、子类检查、与实际类型比较的差异，以及 bool 与 int 的继承关系。
