# Runs a student's program inside Pyodide. input() takes its values from a list.
import builtins, io, os, random, sys, traceback, json


class NeedInput(BaseException):
    pass


class TooMuch(BaseException):
    pass


def run_program(code, inputs, files, calls, seed):
    os.makedirs("/work", exist_ok=True)
    os.chdir("/work")
    for f in os.listdir("."):
        os.remove(f)
    for name, text in files.items():
        with open(name, "w") as f:
            f.write(text)
    values = list(inputs)
    screen = []  # everything the user sees
    printed = []  # only what print writes, without prompts and typed values

    class Out(io.TextIOBase):
        def write(self, s):
            screen.append(s)
            printed.append(s)
            if len(screen) > 20000:
                raise TooMuch()
            return len(s)

    def ask(prompt=""):
        screen.append(str(prompt))
        if not values:
            raise NeedInput()
        v = values.pop(0)
        screen.append("\x01" + v + "\x02\n")
        return v

    result = {"state": "ok", "error": "", "line": None, "calls": []}
    old = sys.stdout, builtins.input
    sys.stdout, builtins.input = Out(), ask
    random.seed(seed)
    space = {"__name__": "__main__"}
    try:
        exec(compile(code, "program", "exec"), space)
        for c in calls:
            before = len(printed)
            v = eval(c, space)
            result["calls"].append([repr(v), "".join(printed[before:])])
    except NeedInput:
        result["state"] = "input"
    except TooMuch:
        result["state"] = "long"
    except SystemExit:
        pass
    except BaseException as e:
        result["state"] = "error"
        msg = e.msg if isinstance(e, SyntaxError) else str(e)
        result["error"] = type(e).__name__ + ": " + msg
        if isinstance(e, SyntaxError):
            result["line"] = e.lineno
        else:
            lines = [t.lineno for t in traceback.extract_tb(e.__traceback__) if t.filename == "program"]
            result["line"] = lines[-1] if lines else None
    finally:
        sys.stdout, builtins.input = old
    result["left"] = len(values)
    result["screen"] = "".join(screen)
    result["printed"] = "".join(printed)
    result["files"] = {}
    for f in sorted(os.listdir(".")):
        try:
            with open(f) as g:
                result["files"][f] = g.read()
        except (OSError, UnicodeDecodeError):
            pass
    return json.dumps(result)
