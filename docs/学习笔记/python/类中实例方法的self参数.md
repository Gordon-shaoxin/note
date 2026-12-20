# 类中实例方法的 self 参数

## 问题

Python 类中定义的方法，第一个参数 self 是什么意思？

## 答案

在普通实例方法中，`self` 指向调用这个方法的当前实例对象。可以理解为：谁调用这个方法，self 就指向谁。

```python
class Student:
    def __init__(self, name):
        self.name = name

    def introduce(self):
        print("我叫", self.name)

s1 = Student("小明")
s2 = Student("小红")

s1.introduce()  # 我叫 小明；这次 self 是 s1
s2.introduce()  # 我叫 小红；这次 self 是 s2
```

`__init__` 用于初始化实例。创建 `Student("小明")` 时，Python 自动把新实例传给 self，把字符串传给 name。

`self.name = name` 中，右边的 name 是这次调用传入的参数；左边的 self.name 是保存在当前实例上的属性。不同实例可以各自保存不同的 name。

调用实例方法时，Python 会自动传入该实例，因此不需要自己传 self。对于上面这个类，下面两种调用等价：

```python
s1.introduce()
Student.introduce(s1)
```

self 不是 Python 关键字，而是约定俗成的参数名，建议始终遵守这个约定。这个规则针对实例方法：`@classmethod` 的首参数通常叫 cls，接收类本身；`@staticmethod` 不会自动收到实例或类参数。

## 追问：类.方法与对象.方法是否一样，平时只用对象.方法是否可以？

对于题目中普通实例方法的例子，下面两组调用分别等价：

```python
Student.study(stu1, "Python程序设计")
stu1.study("Python程序设计")

Student.play(stu2)
stu2.play()
```

- `Student.study(stu1, ...)`：手动把 stu1 传给方法的 self 参数。
- `stu1.study(...)`：Python 自动把点前面的 stu1 传给 self。
- `stu2.play()`：虽然调用时括号里没有实参，但方法仍收到自动传入的 self，即 stu2。

例如方法定义为 `def study(self, course)`，调用 `stu1.study("Python程序设计")` 时，self 对应 stu1，course 对应课程字符串。

日常调用普通实例方法，用 `对象.方法(...)` 就可以，也是通常推荐的写法。不要再额外传一遍对象，例如 `stu1.study(stu1, "Python程序设计")`，因为对象已经自动传入，会导致参数过多。

这里的等价针对题目中的方法与实例；不要推广成所有“类.方法”与“对象.方法”总是等价。类方法、静态方法，以及涉及子类重写等情况，需要按各自的绑定与查找规则理解。

## 追问：什么时候用类.方法？所有方法都要写 self 吗？

不是所有方法都写 self，要区分三种方法：

| 方法类型 | 定义方式 | 自动接收什么 | 常用调用方式 |
| --- | --- | --- | --- |
| 实例方法 | def study(self, course) | 当前实例 self | stu.study(course) |
| 类方法 | @classmethod + def create(cls, name) | 当前类 cls | Student.create(name) |
| 静态方法 | @staticmethod + def is_valid_score(score) | 不自动接收实例或类 | Student.is_valid_score(score) |

### 什么时候用类.方法

类方法处理与类有关的事情，例如用另一种入口创建实例；静态方法执行与这个类相关但不需要实例或类状态的工具逻辑。这两类方法通常用类名调用，不需要先创建实例。类方法和静态方法也能通过实例调用，但用类名通常更清楚。

普通实例方法也能通过类名调用，例如 Student.study(stu1, course)，此时必须自己传对象。学习参数绑定、或有意指定某个类中的方法实现时会见到这种写法；日常调用普通实例方法通常用对象.方法即可。

### 最小例子

```python
class Student:
    def __init__(self, name):
        self.name = name

    def study(self, course):
        print(self.name, "正在学习", course)

    @classmethod
    def create(cls, name):
        return cls(name)

    @staticmethod
    def is_valid_score(score):
        return 0 <= score <= 100

stu = Student.create("小明")  # cls 自动接收 Student，返回 Student 实例
stu.study("Python")          # self 自动接收 stu
print(Student.is_valid_score(90))  # True，不自动传入实例或类
```

这里 create 只是用来演示类方法；简单创建实例时直接用 Student("小明") 就够了。

### self 是否必须写

定义普通实例方法时，需要预留第一个形参接收实例，通常命名为 self，即使方法体暂时没使用它也要保留。定义时写 self，调用 stu.study(...) 时不用手动传 self。

类方法的首参数通常写 cls；静态方法没有自动传入的首参数，不需要 self。self 和 cls 都是命名惯例，不是关键字。

“类.方法”只是调用写法，不代表这个方法一定是类方法；是否是类方法，取决于是否使用 @classmethod。

## 追问：类方法与静态方法有什么区别，如何选择，能通过对象调用吗？

两者都能通过类或对象调用。核心区别是 Python 自动传入什么：类方法会自动接收类本身，通常用 cls 接收；静态方法不自动接收类或实例。

```python
class Student:
    school = "第一中学"

    @classmethod
    def show_school(cls):
        print(cls.school)

    @staticmethod
    def is_valid_score(score):
        return 0 <= score <= 100

Student.show_school()       # cls 自动接收 Student，输出 第一中学
Student.is_valid_score(90)  # 返回 True，只收到显式传入的 90

stu = Student()
stu.show_school()           # 也合法；cls 仍是 Student，不是 stu
stu.is_valid_score(90)      # 也合法；不会自动传入 stu
```

选择依据：

- 需要当前实例的属性或行为，例如学生姓名：用实例方法，接收 self。
- 需要调用它的类本身，例如读取/修改类属性，或通过 cls(...) 创建实例：用类方法，接收 cls。
- 逻辑与类相关，但不需要自动获得类或实例，一般只根据显式参数计算结果：用静态方法。

类方法的 cls 能随调用的类变化。例如子类继承 show_school 并设置自己的 school 后，通过子类调用时 cls 会是该子类。静态方法也能显式访问 Student.school，但那是代码写死引用了 Student，不具备自动接收调用类的机制。

类方法和静态方法通常用类名调用，便于读者看出它们不依赖某一个实例；通过对象调用也完全合法。不要为了调用它们而专门创建一个实例。
