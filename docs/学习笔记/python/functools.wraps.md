---
title: "functools.wraps"
aliases: ["wraps", "@functools.wraps(func)", "在定义wrapper()的前面加上@functools.wraps(func)是干什么的"]
domain: "Python"
tags: ["Python/装饰器", "Python/标准库"]
created: "2026-12-16"
updated: "2026-12-16"
source: "官方文档"
---

# functools.wraps

## 问题

在定义装饰器的 `wrapper()` 前面加上 `@functools.wraps(func)` 是干什么的？

## 答案

`@functools.wraps(func)` 的核心作用是：**把被装饰函数 `func` 的元信息（如函数名、文档字符串、类型注解等）复制到包装函数 `wrapper` 上，并设置 `wrapper.__wrapped__ = func`**。

如果不加 `@functools.wraps(func)`，装饰器返回 `wrapper` 后，原函数名实际上指向了 `wrapper`，导致函数名变成 `"wrapper"`、文档字符串丢失、`help()` 和调试信息失真。

### 1. 具体做了什么

`functools.wraps` 本质上是对 `functools.update_wrapper` 的一层偏函数封装（`partial(update_wrapper, wrapped=wrapped, ...)`），在装饰 `wrapper` 时会执行以下操作：

1. **直接复制属性**（由 `functools.WRAPPER_ASSIGNMENTS` 指定）：
   - `__module__`（所属模块）
   - `__name__`（函数名）
   - `__qualname__`（限定名）
   - `__doc__`（文档字符串）
   - `__annotations__`（类型注解）
   - `__type_params__`（泛型类型参数）
2. **合并更新字典**（由 `functools.WRAPPER_UPDATES` 指定）：
   - `__dict__`（用原函数的自定义属性字典更新 `wrapper.__dict__`）
3. **保留原函数引用**：
   - 设置 `wrapper.__wrapped__ = func`。这使得 `inspect.signature()` 等工具可以顺着 `__wrapped__` 找到原函数签名，也方便需要时绕过装饰器直接访问原函数。

### 2. 最小对比示例

```python
import functools
import inspect


def with_wraps(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper


def without_wraps(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper


@with_wraps
def add_good(a: int, b: int) -> int:
    """返回两数之和。"""
    return a + b


@without_wraps
def add_bad(a: int, b: int) -> int:
    """返回两数之和。"""
    return a + b


print(add_good.__name__, repr(add_good.__doc__), add_good.__annotations__)
print(inspect.signature(add_good), hasattr(add_good, "__wrapped__"))

print(add_bad.__name__, repr(add_bad.__doc__), add_bad.__annotations__)
print(inspect.signature(add_bad), hasattr(add_bad, "__wrapped__"))
```

输出：

```text
add_good '返回两数之和。' {'a': <class 'int'>, 'b': <class 'int'>, 'return': <class 'int'>}
(a: int, b: int) -> int True
wrapper None {}
(*args, **kwargs) False
```

### 3. 一句话总结

**`wrapper` 负责替换执行逻辑，`@functools.wraps(func)` 负责让 `wrapper` 在对外身份和元信息上“伪装”成原函数 `func`。**

## 来源

- Python 官方文档：`functools.wraps`（https://docs.python.org/3/library/functools.html#functools.wraps）

## 相关

- [[Python/函数装饰器]]
