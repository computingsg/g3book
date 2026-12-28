/* every program and every correction was run in Python */
const BUGS = [
 {
  "also": {
   "2": "cost = int(tickets) * 4"
  },
  "t": "Ticket total",
  "ch": 9,
  "ask": "Read a number of tickets and print the cost at $4 each.",
  "code": [
   "tickets = input(\"Tickets: \")",
   "cost = tickets * 4",
   "print(\"$\", cost)"
  ],
  "line": 1,
  "kind": "logic",
  "right": "tickets = int(input(\"Tickets: \"))",
  "wrong": [
   "tickets = input(int(\"Tickets: \"))",
   "tickets = str(input(\"Tickets: \"))"
  ],
  "inp": [
   "3"
  ],
  "want": "$ 12",
  "got": "$ 3333",
  "why": "input gives text. \"3\" * 4 repeats it: 3333."
 },
 {
  "also": {},
  "t": "Typing test",
  "ch": 10,
  "ask": "Print Pass for 40 words a minute or more, and Fail for less.",
  "code": [
   "words = int(input(\"Words: \"))",
   "if words > 40:",
   "    print(\"Pass\")",
   "else:",
   "    print(\"Fail\")"
  ],
  "line": 2,
  "kind": "logic",
  "right": "if words >= 40:",
  "wrong": [
   "if words < 40:",
   "if words = 40:"
  ],
  "inp": [
   "40"
  ],
  "want": "Pass",
  "got": "Fail",
  "why": "Test the limit itself: exactly 40 must pass."
 },
 {
  "also": {},
  "t": "Table of three",
  "ch": 11,
  "ask": "Print 3, 6, 9, 12 and 15.",
  "code": [
   "for i in range(1, 5):",
   "    print(i * 3)"
  ],
  "line": 1,
  "kind": "logic",
  "right": "for i in range(1, 6):",
  "wrong": [
   "for i in range(0, 5):",
   "for i in range(5):"
  ],
  "inp": [],
  "want": "3\n6\n9\n12\n15",
  "got": "3\n6\n9\n12",
  "why": "range stops before its second value."
 },
 {
  "also": {},
  "t": "Password",
  "ch": 11,
  "ask": "Ask again until the user types orchid.",
  "code": [
   "word = input(\"Password: \")",
   "while word != \"orchid\"",
   "    word = input(\"Password: \")",
   "print(\"Open\")"
  ],
  "line": 2,
  "kind": "syntax",
  "right": "while word != \"orchid\":",
  "wrong": [
   "while word =! \"orchid\":",
   "if word != \"orchid\":"
  ],
  "inp": [
   "rose",
   "lily",
   "orchid"
  ],
  "want": "Open",
  "got": "SyntaxError: expected ':'",
  "why": "A colon ends every line with while, for, if, else and def."
 },
 {
  "also": {},
  "t": "Last letter",
  "ch": 12,
  "ask": "Print the last letter of a word.",
  "code": [
   "word = input(\"Word: \")",
   "print(word[len(word)])"
  ],
  "line": 2,
  "kind": "runtime",
  "right": "print(word[len(word) - 1])",
  "wrong": [
   "print(word[-0])",
   "print(len(word[1]))"
  ],
  "inp": [
   "mango"
  ],
  "want": "o",
  "got": "IndexError: string index out of range",
  "why": "Positions begin at 0, so the last one is the length minus 1."
 },
 {
  "also": {
   "3": "print(word.upper())"
  },
  "t": "Capital letters",
  "ch": 12,
  "ask": "Print the word in capital letters.",
  "code": [
   "word = input(\"Word: \")",
   "word.upper()",
   "print(word)"
  ],
  "line": 2,
  "kind": "logic",
  "right": "word = word.upper()",
  "wrong": [
   "upper(word)",
   "print(word.lower())"
  ],
  "inp": [
   "mrt"
  ],
  "want": "MRT",
  "got": "mrt",
  "why": "The method makes a new string. Store it."
 },
 {
  "also": {},
  "t": "Count the hot days",
  "ch": 13,
  "ask": "Print how many temperatures are above 33.",
  "code": [
   "temps = [31, 34, 35, 33]",
   "count = 0",
   "for t in temps:",
   "    if t > 33:",
   "        count = 1",
   "print(count)"
  ],
  "line": 5,
  "kind": "logic",
  "right": "        count = count + 1",
  "wrong": [
   "        count = count + t",
   "        count == count + 1"
  ],
  "inp": [],
  "want": "2",
  "got": "1",
  "why": "The variable must grow, not begin again."
 },
 {
  "also": {},
  "t": "Look up a price",
  "ch": 14,
  "ask": "Print the price of the item, or Not sold.",
  "code": [
   "prices = {\"bun\": 1.2, \"tea\": 1.6}",
   "item = input(\"Item: \")",
   "if item in prices:",
   "    print(prices[\"item\"])",
   "else:",
   "    print(\"Not sold\")"
  ],
  "line": 4,
  "kind": "runtime",
  "right": "    print(prices[item])",
  "wrong": [
   "    print(prices(item))",
   "    print(item[prices])"
  ],
  "inp": [
   "tea"
  ],
  "want": "1.6",
  "got": "KeyError: 'item'",
  "why": "With quotation marks, Python looks for the key \"item\". Use the variable."
 },
 {
  "also": {},
  "t": "Total of a list",
  "ch": 15,
  "ask": "The function returns the total of the list.",
  "code": [
   "def total(numbers):",
   "    result = 0",
   "    for n in numbers:",
   "        result = result + n",
   "        return result",
   "",
   "print(total([4, 5, 6]))"
  ],
  "line": 5,
  "kind": "logic",
  "right": "    return result",
  "wrong": [
   "        print(result)",
   "return result"
  ],
  "inp": [],
  "want": "15",
  "got": "4",
  "why": "return ends the function at once. It must come after the loop."
 },
 {
  "also": {},
  "t": "One name on each line",
  "ch": 16,
  "ask": "Build the text for a file, with one name on each line.",
  "code": [
   "names = [\"Ana\", \"Ben\", \"Cy\"]",
   "text = \"\"",
   "for name in names:",
   "    text = text + name",
   "print(text)"
  ],
  "line": 4,
  "kind": "logic",
  "right": "    text = text + name + \"\\n\"",
  "wrong": [
   "    text = name + \"\\n\"",
   "    text = text + \"\\n\""
  ],
  "inp": [],
  "want": "Ana\nBen\nCy",
  "got": "AnaBenCy",
  "why": "Neither write nor + begins a new line. You must add \\n."
 },
 {
  "also": {},
  "t": "Valid mark",
  "ch": 17,
  "ask": "Ask again while the mark is not from 0 to 50.",
  "code": [
   "mark = int(input(\"Mark: \"))",
   "while mark < 0 and mark > 50:",
   "    mark = int(input(\"Mark: \"))",
   "print(\"Saved\", mark)"
  ],
  "line": 2,
  "kind": "logic",
  "right": "while mark < 0 or mark > 50:",
  "wrong": [
   "while mark >= 0 and mark <= 50:",
   "if mark < 0 or mark > 50:"
  ],
  "inp": [
   "70",
   "-1",
   "40"
  ],
  "want": "Saved 40",
  "got": "Saved 70",
  "why": "No number is below 0 and above 50 at the same time, so the loop never runs."
 },
 {
  "also": {},
  "t": "Average time",
  "ch": 19,
  "ask": "Print the average of the times.",
  "code": [
   "times = [12, 15, 9]",
   "total = 0",
   "for t in times:",
   "    total = total + t",
   "print(total / len(time))"
  ],
  "line": 5,
  "kind": "runtime",
  "right": "print(total / len(times))",
  "wrong": [
   "print(total / time)",
   "print(len(times) / total)"
  ],
  "inp": [],
  "want": "12.0",
  "got": "NameError: name 'time' is not defined",
  "why": "The name of a variable must be written in the same way every time."
 }
];
