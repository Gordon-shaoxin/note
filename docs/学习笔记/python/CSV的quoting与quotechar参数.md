# CSV 的 quoting 与 quotechar 参数

## 问题

`writer = csv.writer(file, delimiter='|', quoting=csv.QUOTE_ALL)` 中，`quoting` 和 `quotechar` 分别控制什么？

## 答案

- `quoting` 决定字段何时需要加引号，是“加引号的规则”。常用值有：
  - `csv.QUOTE_MINIMAL`：默认值，只给包含分隔符、引号或换行符等特殊内容的字段加引号。
  - `csv.QUOTE_ALL`：每个字段都加引号。
  - `csv.QUOTE_NONNUMERIC`：写出时给非数字字段加引号；读取时会把未加引号的字段转为浮点数。
  - `csv.QUOTE_NONE`：不使用引号；若字段里有分隔符等特殊字符，需要设置 `escapechar`，否则可能报错。
- `quotechar` 决定用哪个单字符作为包住字段的引号，是“引号字符”。默认是双引号 `"`。

因此：

```python
writer = csv.writer(file, delimiter='|', quoting=csv.QUOTE_ALL)
writer.writerow(['Alice', 'a|b'])
```

输出类似：

```text
"Alice"|"a|b"
```

这里 `|` 仍是字段分隔符，双引号是默认的 `quotechar`；`QUOTE_ALL` 让每个字段都被双引号包住。如果改为 `quotechar="'"`，字段就会使用单引号包围。字段内容本身含有引号时，默认会把内部双引号重复转义，例如 `他说"你好"` 会写成 `"他说""你好"""`。

读取这种文件时，`csv.reader` 应使用相同的 `delimiter`、`quoting` 和 `quotechar` 设置，这样才能按相同规则拆字段。

## 来源

[Python 官方 csv 文档](https://docs.python.org/3/library/csv.html)
