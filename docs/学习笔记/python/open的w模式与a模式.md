# open 的 w 模式与 a 模式

## 问题

使用 open 打开文件时，w 操作模式会覆盖之前的内容吗？

## 答案

是的。使用 `open(..., "w")` 时：

- 文件已存在：成功打开时立即清空原有内容，即使之后没有调用 `write()`。
- 文件不存在：创建新文件（前提是父目录存在且有写入权限）。

```python
# 假设 data.txt 原来包含：旧内容
with open("data.txt", "w", encoding="utf-8") as f:
    f.write("新内容")
# 文件现在只包含：新内容
```

如果希望保留原有内容，并在末尾追加，使用 `"a"` 模式：

```python
with open("data.txt", "a", encoding="utf-8") as f:
    f.write("\n追加内容")
```

`write()` 不会自动换行；上例的 `\n` 是显式添加的换行符。`"a"` 模式在文件不存在时也会创建文件。
