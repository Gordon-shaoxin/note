# 动态添加属性、方法属性与 AttributeError

## 问题

如何通俗理解：Python 可以动态为对象添加属性，方法本质上也是属性，给对象发送无法接收的消息会引发 AttributeError？

## 答案

可以把学生对象看成一张学生档案。属性记录信息，方法提供可以执行的行为。通过点号访问它们。

```python
class Student:
    def __init__(self, name):
        self.name = name

    def study(self, course):
        print(self.name, "正在学习", course)

stu = Student("小明")
```

### 1. 动态添加属性

“动态”指程序运行过程中。普通自定义类的实例通常允许创建之后再增加属性，不必事先在类中列出所有属性。

```python
stu.age = 18
print(stu.age)  # 18
stu.age = 19   # 已有属性重新赋值
```

self.name = name 同样是在给实例设置属性，只是写在初始化方法中。stu.age = 18 则在对象创建之后进行。

这种新增只作用于当前对象，不会自动给其他实例增加 age：

```python
stu2 = Student("小红")
print(stu2.age)  # AttributeError
```

### 2. 方法也能作为属性访问

stu.name 取得名字，stu.study 取得与 stu 绑定的方法。方法也是通过属性访问机制取得的；普通实例方法通常定义在类上，访问时绑定到实例，并不意味着每个实例都存了一份函数。

```python
method = stu.study      # 取得方法，尚未执行 study 的方法体
method("Python")       # 执行方法，self 自动对应 stu
stu.study("Python")    # 也可以直接调用
```

关键区别：stu.study 是取得方法，stu.study("Python") 是取得方法后调用。数据属性通常保存信息；方法属性可以调用。

### 3. “发送消息”就是请求对象执行某个操作

在这里，stu.study("Python") 可以描述成向 stu 发送 study 消息，请它学习 Python。这是面向对象的说法，不是发送网络消息，通常直接理解为“调用方法”即可。

### 4. 为什么不存在的方法也会报 AttributeError

执行 stu.fly() 时，Python 先查找 stu 的 fly 属性，再调用查找到的结果。本例没有定义 fly，属性查找就失败了，因此还没有执行到调用阶段：

```python
stu.fly()
# AttributeError: 'Student' object has no attribute 'fly'
```

访问不存在的数据属性也一样：

```python
print(stu.height)
# AttributeError: 'Student' object has no attribute 'height'
```

AttributeError 可理解为“无法访问这个属性”。它不只针对普通数据，也可以来自查找方法的过程。

### 5. 不要把所有方法调用错误都归为 AttributeError

```python
stu.age()    # TypeError：age 存在，但它是整数，不能像函数一样调用
stu.study()  # TypeError：方法存在，但缺少 course 参数
```

“方法不存在”与“方法调用参数不正确”是不同问题。对题目中的普通类而言，找不到属性时报 AttributeError；找到属性但它不可调用、或调用时参数不匹配，通常报 TypeError。

### 6. 原文的适用范围

普通自定义类的实例通常支持动态新增属性，但不是所有 Python 对象都允许。比如列表实例不能任意增加自定义属性，使用 __slots__ 的类也可以限制属性。该能力更准确地说是对象模型允许运行时新增属性；“动态类型”主要指名称没有固定的数据类型，两者有关，但不是同一概念。

## 示例核对

已运行最小示例，确认新增实例属性、绑定方法保留实例、不存在属性抛 AttributeError、整数属性被调用及缺少方法参数时抛 TypeError，以及列表实例不支持任意新增属性。
