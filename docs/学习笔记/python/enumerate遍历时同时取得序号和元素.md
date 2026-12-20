# enumerate：遍历时同时取得序号和元素

## 问题

`for line_number, event in enumerate(events, start=1):`中的enumerate是什么用法？

## 答案

enumerate是Python内置函数，用于遍历可迭代对象时，同时取得计数序号和对应元素。基本形式为`enumerate(可迭代对象, start=起始序号)`；省略start时从0开始。

```python
events = ["启动", "登录失败", "空闲"]

for line_number, event in enumerate(events, start=1):
    print(line_number, event)
```

输出：

```text
1 启动
2 登录失败
3 空闲
```

enumerate每轮提供一个二元组，例如`(1, "启动")`。for语句把它拆包，序号赋给line_number，元素赋给event。变量名由程序员选择，叫index/item或number/value也可以。

原题events是字典列表，因此event取得一整条事件字典，而不是只取得message或字典中的键。line_number从1开始，正好用于判断输出文件的第3行，例如`if line_number == 3:`。

相当于自行维护一个计数器：

```python
line_number = 1
for event in events:
    print(line_number, event)
    line_number += 1
```

start=1只改变enumerate提供的计数，不改变原列表索引：第一轮的event仍为events[0]，不会从第二个元素开始。enumerate返回一个迭代器，不是直接返回列表；若要观察所有序号与元素的配对，可临时使用`list(enumerate(events, start=1))`。

## 对照

| 写法 | 每轮获得什么 |
|---|---|
| `for event in events:` | 当前元素 |
| `for line_number, event in enumerate(events, start=1):` | 从1开始的序号和当前元素 |

同样可以用于字符串、文件等可迭代对象，不限于列表。这里的enumerate与定义枚举类的Enum是不同概念。

## 追问：一定要写两个遍历变量吗？

不一定。`enumerate(items)` 每轮产生一个包含“序号”和“元素”的二元组；`for` 的目标变量可以把它拆成两个名字，也可以用一个变量接住整组：

```python
items = ["a", "b"]

for pair in enumerate(items):
    print(pair[0], pair[1])  # pair[0] 是序号，pair[1] 是元素
```

常见的两个变量写法是解包：

```python
for index, item in enumerate(items):
    print(index, item)
```

如果只需要元素，可以用 `_` 接住并忽略序号：

```python
for _, item in enumerate(items):
    print(item)
```

所以，`enumerate` 本身不强制两个遍历变量；只有写成 `for index, item in ...` 这种解包形式时，才需要两个接收位置。
