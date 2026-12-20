# print 的 end 参数

## 问题

print 函数中的 end 参数是指以什么结尾吗？

## 答案

对，`end` 指定一次 `print()` 输出完所有内容后，追加什么字符串。默认是 `end="\n"`，即换行。

```python
print("你好")
print("Python")
# 输出：
# 你好
# Python
```

设为 `end=" "`，就在结尾加空格，不换行，下一次输出接在后面：

```python
print("你好", end=" ")
print("Python")
# 输出：你好 Python
```

设为 `end=""`，结尾不追加任何字符；也可以设成其他字符串：

```python
print("A", end="")
print("B", end="!")
# 输出：AB!（末尾没有换行）
```

`end` 控制一次 print 输出的结尾；`sep` 控制同一次 print 中多个对象之间的分隔符。

```python
print("A", "B", sep="-", end="!")
# 输出：A-B!
```

`end` 是只能按关键字传入的参数，调用时需要写 `end=...`。`print("A", " ")` 中的空格是另一个输出对象，不是在设置 end。
