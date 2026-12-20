# JSON与JSONL读写和坏行处理

## 问题

第三周第四天：将事件列表写成events.json，再读回比较；另建events.jsonl，每行一个含timestamp、level、service、message的JSON对象，第3行故意写坏，逐行解析时报告行号并继续。要求JSON往返相等，JSONL有效5条、坏行1条。

## 参考代码

保存为week03/json_events.py，在week03目录运行python json_events.py。程序在当前工作目录生成或覆盖练习文件events.json与events.jsonl；不修改上一天的events.txt。

```python
import json

events = [
    {"timestamp": "2026-01-01T00:00:00+00:00", "level": "INFO", "service": "api", "message": "启动"},
    {"timestamp": "2026-01-01T00:01:00+00:00", "level": "ERROR", "service": "auth", "message": "登录失败"},
    {"timestamp": "2026-01-01T00:02:00+00:00", "level": "WARN", "service": "api", "message": "响应较慢"},
    {"timestamp": "2026-01-01T00:03:00+00:00", "level": "ERROR", "service": "auth", "message": "账户锁定"},
    {"timestamp": "2026-01-01T00:04:00+00:00", "level": "INFO", "service": "api", "message": "请求完成"},
    {"timestamp": "2026-01-01T00:05:00+00:00", "level": "INFO", "service": "worker", "message": "空闲"},
]

# 一、把完整列表保存为一个JSON数组
with open("events.json", "w", encoding="utf-8") as file:
    json.dump(events, file, ensure_ascii=False, indent=2)

with open("events.json", "r", encoding="utf-8") as file:
    restored_events = json.load(file)

assert restored_events == events
print("JSON往返一致：", restored_events == events)
print("JSON记录数：", len(restored_events))

# 二、每行保存一个JSON对象；用坏文本替换第3条
with open("events.jsonl", "w", encoding="utf-8") as file:
    for line_number, event in enumerate(events, start=1):
        if line_number == 3:
            file.write("{bad json}\n")
        else:
            file.write(json.dumps(event, ensure_ascii=False) + "\n")

# 三、逐行解析JSONL，坏行不影响后续行
valid_events = []
bad_line_numbers = []

with open("events.jsonl", "r", encoding="utf-8") as file:
    for line_number, line in enumerate(file, start=1):
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            bad_line_numbers.append(line_number)
            print("JSONL第", line_number, "行格式错误，已跳过")
            continue

        valid_events.append(event)

print("JSONL有效记录：", len(valid_events))
print("JSONL坏行数量：", len(bad_line_numbers))
print("坏行行号：", bad_line_numbers)
print("中文消息：", valid_events[1]["message"])

assert len(valid_events) == 5
assert bad_line_numbers == [3]
assert valid_events == events[:2] + events[3:]

print("全部验收通过")
```

预期输出：

```text
JSON往返一致： True
JSON记录数： 6
JSONL第 3 行格式错误，已跳过
JSONL有效记录： 5
JSONL坏行数量： 1
坏行行号： [3]
中文消息： 登录失败
全部验收通过
```

## dump、dumps、load、loads

| 方法 | 输入与输出 |
|---|---|
| json.dump(data, file) | Python对象序列化后写入文件对象 |
| json.dumps(data) | Python对象序列化为JSON字符串 |
| json.load(file) | 从文件读取完整JSON文档并还原为Python对象 |
| json.loads(text) | 解析包含一个JSON文档的字符串，得到Python对象 |

本题events是列表，元素是字典；写JSON后分别对应数组与对象。ensure_ascii=False使中文保留为可读字符，encoding="utf-8"决定文件文本编码，两者作用不同。indent=2仅用于完整JSON文件的可读排版；本题JSONL每条必须占一行，不能照搬多行缩进排版。

## JSON与JSONL不能混读的原因

events.json整体是一个JSON文档，最外层是数组；换行只是排版，用json.load读取整个文档。

events.jsonl每一行都是独立JSON文档；本题每个文档为一个对象，文档之间用换行分隔，整体没有包在数组里。即便每一行都合法，对多条记录的JSONL直接json.load通常仍会报Extra data，因为第一条文档之后还有其他文档。反过来，缩进排版的JSON数组也不能逐行loads，因为单独一行往往不是完整文档。

## 坏行处理与范围

JSONDecodeError只在单行解析的边界捕获。放在整个循环外会让第一次坏行终止剩余处理。本例第3行替换掉一条正常数据，所以六行中有5好1坏；如果在六条好记录之外追加坏行，会变成6好1坏，不符合本题固定验收。

此练习只检查JSON语法，没有检查字段必需性、等级范围和时间合法性。json.loads成功不代表业务数据一定合格。示例数据均人工构造。

## 验证

2026-12-07：完整程序在临时目录实际运行，JSON往返、六条JSON记录、JSONL五好一坏、坏行行号3、坏行后继续读取和中文内容均已用断言核对通过。
## 追问：json.dump中的参数分别是什么

以`json.dump(events, file, ensure_ascii=False, indent=2)`为例：

| 参数 | 含义 |
|---|---|
| events | 要转换并写入的Python对象，对应参数名obj；本题是由字典组成的列表 |
| file | 接收JSON文本的文件对象，对应参数名fp；本题来自open返回值，不是文件名字符串 |
| ensure_ascii=False | 不强制将非ASCII字符转义，中文可直接显示；默认True会将中文等字符写为转义形式，但读回含义不变 |
| indent=2 | 美化排版，每深入一层缩进两个空格；默认None不启用这种缩进排版 |

```python
import json

data = {"message": "登录失败", "count": 2}

with open("example.json", "w", encoding="utf-8") as file:
    json.dump(data, file, ensure_ascii=False, indent=2)
```

文件内容：

```json
{
  "message": "登录失败",
  "count": 2
}
```

encoding="utf-8"是open的参数，控制文件编码；ensure_ascii是json.dump的参数，控制JSON中字符是否转义，二者作用不同。ensure_ascii=False并不等于设置UTF-8编码。

调用形式可概括为`json.dump(obj, fp, *, ensure_ascii=True, indent=None, ...)`，这里只列出本次涉及的选项；星号表示后面的选项需要用参数名传递，不是要在实际调用里输入星号。

json.dump直接把JSON文本写入文件对象，返回None；要取得JSON字符串则使用json.dumps。本题不需要展开其他可选参数。

## 追问：为什么JSONL要用file.write(json.dumps(event) + "\n")，不能只写json.dumps

json.dumps(event, ensure_ascii=False)只把Python对象转换成JSON字符串并返回，不会写入文件。单独调用后不接收或使用结果，返回的字符串就没有保存。外层file.write负责把这个字符串写到已打开的文件；末尾加换行用于分隔JSONL记录。

```python
text = json.dumps(event, ensure_ascii=False)
file.write(text + "\n")
```

这两行与`file.write(json.dumps(event, ensure_ascii=False) + "\n")`等价。

也可以直接用json.dump写文件：

```python
json.dump(event, file, ensure_ascii=False)
file.write("\n")
```

dump和dumps都不会自动追加记录换行。连续写两个对象而不加换行，会成为`{"service": "api"}{"service": "auth"}`，既不符合本题一行一条的JSONL约定，也不是一个合法的完整JSON文档。

若写`json.dump(events, file)`，保存的是整个列表对应的JSON数组，属于本题的events.json方案，并非每行一个事件的JSONL方案。输出JSONL时不使用多行缩进indent，以免一条记录被拆成多行。

原代码第3行写`{bad json}`是题目故意制造坏行的练习要求；正常业务应每条都写合法JSON，不需要该if分支。


## 追问：dump、dumps、load、loads 只能处理字典吗？

不只字典。`json.dump()` 和 `json.dumps()` 可以序列化 JSON 支持的 Python 值，包括 `dict`、`list`、`tuple`、`str`、整数、浮点数、布尔值和 `None`。`dump` 写入文件对象，`dumps` 返回 JSON 字符串。

```python
import json

text = json.dumps(["网络", 3, True, None])
print(text)  # ["网络", 3, true, null]
value = json.loads(text)
print(value)  # ['网络', 3, True, None]
```

`json.load()` 从文件对象读取 JSON，`json.loads()` 从 JSON 字符串读取。读取结果由 JSON 内容决定：JSON 数组变成 Python `list`，字符串变成 `str`，数字变成 `int` 或 `float`，`true`/`false` 变成布尔值，`null` 变成 `None`；JSON 对象才会变成 `dict`。

注意，JSON 只有有限几种数据类型，所以 Python 类型未必能原样往返。例如 `tuple` 会写成 JSON 数组，读回后是 `list`；`set` 和自定义类等默认不支持直接序列化。自定义对象可通过 `default=`（或自定义 `JSONEncoder`）先转成 JSON 支持的值；解码时若要恢复为特定对象，可使用 `object_hook` 等自定义逻辑。
