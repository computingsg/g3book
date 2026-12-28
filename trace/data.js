/* made by running the programs in Python */
const TRACE = [
 {
  "t": "Add in a loop",
  "ch": 11,
  "cols": [
   "i",
   "total"
  ],
  "note": "One row for each time the loop runs, at the end of the body.",
  "v": [
   {
    "code": "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)",
    "rows": [
     [
      "1",
      "1"
     ],
     [
      "2",
      "3"
     ],
     [
      "3",
      "6"
     ],
     [
      "4",
      "10"
     ]
    ],
    "out": "10"
   },
   {
    "code": "total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)",
    "rows": [
     [
      "1",
      "1"
     ],
     [
      "2",
      "3"
     ],
     [
      "3",
      "6"
     ],
     [
      "4",
      "10"
     ],
     [
      "5",
      "15"
     ]
    ],
    "out": "15"
   },
   {
    "code": "total = 0\nfor i in range(1, 4):\n    total = total + i\nprint(total)",
    "rows": [
     [
      "1",
      "1"
     ],
     [
      "2",
      "3"
     ],
     [
      "3",
      "6"
     ]
    ],
    "out": "6"
   }
  ]
 },
 {
  "t": "Doubling",
  "ch": 11,
  "cols": [
   "n",
   "count"
  ],
  "note": "One row for each time the loop runs, at the end of the body.",
  "v": [
   {
    "code": "n = 3\ncount = 0\nwhile n < 40:\n    n = n * 2\n    count = count + 1\nprint(count)",
    "rows": [
     [
      "6",
      "1"
     ],
     [
      "12",
      "2"
     ],
     [
      "24",
      "3"
     ],
     [
      "48",
      "4"
     ]
    ],
    "out": "4"
   },
   {
    "code": "n = 5\ncount = 0\nwhile n < 60:\n    n = n * 2\n    count = count + 1\nprint(count)",
    "rows": [
     [
      "10",
      "1"
     ],
     [
      "20",
      "2"
     ],
     [
      "40",
      "3"
     ],
     [
      "80",
      "4"
     ]
    ],
    "out": "4"
   },
   {
    "code": "n = 1\ncount = 0\nwhile n < 20:\n    n = n * 2\n    count = count + 1\nprint(count)",
    "rows": [
     [
      "2",
      "1"
     ],
     [
      "4",
      "2"
     ],
     [
      "8",
      "3"
     ],
     [
      "16",
      "4"
     ],
     [
      "32",
      "5"
     ]
    ],
    "out": "5"
   }
  ]
 },
 {
  "t": "Largest so far",
  "ch": 13,
  "cols": [
   "number",
   "best"
  ],
  "note": "One row for each number, after the if.",
  "v": [
   {
    "code": "numbers = [4, 7, 2, 9]\nbest = numbers[0]\nfor number in numbers:\n    if number > best:\n        best = number\nprint(best)",
    "rows": [
     [
      "4",
      "4"
     ],
     [
      "7",
      "7"
     ],
     [
      "2",
      "7"
     ],
     [
      "9",
      "9"
     ]
    ],
    "out": "9"
   },
   {
    "code": "numbers = [6, 3, 8, 8, 1]\nbest = numbers[0]\nfor number in numbers:\n    if number > best:\n        best = number\nprint(best)",
    "rows": [
     [
      "6",
      "6"
     ],
     [
      "3",
      "6"
     ],
     [
      "8",
      "8"
     ],
     [
      "8",
      "8"
     ],
     [
      "1",
      "8"
     ]
    ],
    "out": "8"
   },
   {
    "code": "numbers = [-5, -2, -7, 0]\nbest = numbers[0]\nfor number in numbers:\n    if number > best:\n        best = number\nprint(best)",
    "rows": [
     [
      "-5",
      "-5"
     ],
     [
      "-2",
      "-2"
     ],
     [
      "-7",
      "-2"
     ],
     [
      "0",
      "0"
     ]
    ],
    "out": "0"
   }
  ]
 },
 {
  "t": "Two counters",
  "ch": 11,
  "cols": [
   "x",
   "even",
   "odd"
  ],
  "note": "One row for each value of x, after the if and else.",
  "v": [
   {
    "code": "even = 0\nodd = 0\nfor x in range(2, 14, 3):\n    if x % 2 == 0:\n        even = even + 1\n    else:\n        odd = odd + 1\nprint(even, odd)",
    "rows": [
     [
      "2",
      "1",
      "0"
     ],
     [
      "5",
      "1",
      "1"
     ],
     [
      "8",
      "2",
      "1"
     ],
     [
      "11",
      "2",
      "2"
     ]
    ],
    "out": "2 2"
   },
   {
    "code": "even = 0\nodd = 0\nfor x in range(1, 10, 2):\n    if x % 2 == 0:\n        even = even + 1\n    else:\n        odd = odd + 1\nprint(even, odd)",
    "rows": [
     [
      "1",
      "0",
      "1"
     ],
     [
      "3",
      "0",
      "2"
     ],
     [
      "5",
      "0",
      "3"
     ],
     [
      "7",
      "0",
      "4"
     ],
     [
      "9",
      "0",
      "5"
     ]
    ],
    "out": "0 5"
   },
   {
    "code": "even = 0\nodd = 0\nfor x in range(10, 0, -3):\n    if x % 2 == 0:\n        even = even + 1\n    else:\n        odd = odd + 1\nprint(even, odd)",
    "rows": [
     [
      "10",
      "1",
      "0"
     ],
     [
      "7",
      "1",
      "1"
     ],
     [
      "4",
      "2",
      "1"
     ],
     [
      "1",
      "2",
      "2"
     ]
    ],
    "out": "2 2"
   }
  ]
 },
 {
  "t": "Building a string",
  "ch": 12,
  "cols": [
   "char",
   "result"
  ],
  "note": "One row for each letter. Write text without quotation marks.",
  "v": [
   {
    "code": "word = \"noon\"\nresult = \"\"\nfor char in word:\n    if char != \"n\":\n        result = char + result\nprint(result)",
    "rows": [
     [
      "n",
      ""
     ],
     [
      "o",
      "o"
     ],
     [
      "o",
      "oo"
     ],
     [
      "n",
      "oo"
     ]
    ],
    "out": "oo"
   },
   {
    "code": "word = \"tide\"\nresult = \"\"\nfor char in word:\n    if char != \"i\":\n        result = char + result\nprint(result)",
    "rows": [
     [
      "t",
      "t"
     ],
     [
      "i",
      "t"
     ],
     [
      "d",
      "dt"
     ],
     [
      "e",
      "edt"
     ]
    ],
    "out": "edt"
   },
   {
    "code": "word = \"kaya\"\nresult = \"\"\nfor char in word:\n    if char != \"y\":\n        result = char + result\nprint(result)",
    "rows": [
     [
      "k",
      "k"
     ],
     [
      "a",
      "ak"
     ],
     [
      "y",
      "ak"
     ],
     [
      "a",
      "aak"
     ]
    ],
    "out": "aak"
   }
  ]
 },
 {
  "t": "Digits of a number",
  "ch": 11,
  "cols": [
   "digit",
   "n",
   "total"
  ],
  "note": "One row for each time the loop runs, at the end of the body.",
  "v": [
   {
    "code": "n = 507\ntotal = 0\nwhile n > 0:\n    digit = n % 10\n    total = total + digit\n    n = n // 10\nprint(total)",
    "rows": [
     [
      "7",
      "50",
      "7"
     ],
     [
      "0",
      "5",
      "7"
     ],
     [
      "5",
      "0",
      "12"
     ]
    ],
    "out": "12"
   },
   {
    "code": "n = 1284\ntotal = 0\nwhile n > 0:\n    digit = n % 10\n    total = total + digit\n    n = n // 10\nprint(total)",
    "rows": [
     [
      "4",
      "128",
      "4"
     ],
     [
      "8",
      "12",
      "12"
     ],
     [
      "2",
      "1",
      "14"
     ],
     [
      "1",
      "0",
      "15"
     ]
    ],
    "out": "15"
   },
   {
    "code": "n = 96\ntotal = 0\nwhile n > 0:\n    digit = n % 10\n    total = total + digit\n    n = n // 10\nprint(total)",
    "rows": [
     [
      "6",
      "9",
      "6"
     ],
     [
      "9",
      "0",
      "15"
     ]
    ],
    "out": "15"
   }
  ]
 },
 {
  "t": "Loop in a loop",
  "ch": 11,
  "cols": [
   "i",
   "j",
   "k"
  ],
  "note": "One row for each time the inner body runs.",
  "v": [
   {
    "code": "k = 0\nfor i in range(2):\n    for j in range(i, 3):\n        k = k + j\nprint(k)",
    "rows": [
     [
      "0",
      "0",
      "0"
     ],
     [
      "0",
      "1",
      "1"
     ],
     [
      "0",
      "2",
      "3"
     ],
     [
      "1",
      "1",
      "4"
     ],
     [
      "1",
      "2",
      "6"
     ]
    ],
    "out": "6"
   },
   {
    "code": "k = 0\nfor i in range(3):\n    for j in range(i, 3):\n        k = k + j\nprint(k)",
    "rows": [
     [
      "0",
      "0",
      "0"
     ],
     [
      "0",
      "1",
      "1"
     ],
     [
      "0",
      "2",
      "3"
     ],
     [
      "1",
      "1",
      "4"
     ],
     [
      "1",
      "2",
      "6"
     ],
     [
      "2",
      "2",
      "8"
     ]
    ],
    "out": "8"
   },
   {
    "code": "k = 0\nfor i in range(2):\n    for j in range(i, 4):\n        k = k + j\nprint(k)",
    "rows": [
     [
      "0",
      "0",
      "0"
     ],
     [
      "0",
      "1",
      "1"
     ],
     [
      "0",
      "2",
      "3"
     ],
     [
      "0",
      "3",
      "6"
     ],
     [
      "1",
      "1",
      "7"
     ],
     [
      "1",
      "2",
      "9"
     ],
     [
      "1",
      "3",
      "12"
     ]
    ],
    "out": "12"
   }
  ]
 },
 {
  "t": "Counting with a dictionary",
  "ch": 14,
  "cols": [
   "item",
   "counts[item]",
   "len(counts)"
  ],
  "note": "One row for each item. Write text without quotation marks.",
  "v": [
   {
    "code": "counts = {}\nfor item in [\"a\", \"b\", \"a\", \"a\"]:\n    if item in counts:\n        counts[item] = counts[item] + 1\n    else:\n        counts[item] = 1\nprint(len(counts))",
    "rows": [
     [
      "a",
      "1",
      "1"
     ],
     [
      "b",
      "1",
      "2"
     ],
     [
      "a",
      "2",
      "2"
     ],
     [
      "a",
      "3",
      "2"
     ]
    ],
    "out": "2"
   },
   {
    "code": "counts = {}\nfor item in [\"tea\", \"milk\", \"tea\"]:\n    if item in counts:\n        counts[item] = counts[item] + 1\n    else:\n        counts[item] = 1\nprint(len(counts))",
    "rows": [
     [
      "tea",
      "1",
      "1"
     ],
     [
      "milk",
      "1",
      "2"
     ],
     [
      "tea",
      "2",
      "2"
     ]
    ],
    "out": "2"
   },
   {
    "code": "counts = {}\nfor item in [\"x\", \"y\", \"y\", \"z\", \"x\"]:\n    if item in counts:\n        counts[item] = counts[item] + 1\n    else:\n        counts[item] = 1\nprint(len(counts))",
    "rows": [
     [
      "x",
      "1",
      "1"
     ],
     [
      "y",
      "1",
      "2"
     ],
     [
      "y",
      "2",
      "2"
     ],
     [
      "z",
      "1",
      "3"
     ],
     [
      "x",
      "2",
      "3"
     ]
    ],
    "out": "3"
   }
  ]
 },
 {
  "t": "A function called in a loop",
  "ch": 15,
  "cols": [
   "n",
   "change(n)",
   "total"
  ],
  "note": "One row for each n, at the end of the body.",
  "v": [
   {
    "code": "def change(x):\n    if x > 5:\n        return x - 5\n    return x + 1\n\ntotal = 0\nfor n in [3, 5, 8]:\n    total = total + change(n)\nprint(total)",
    "rows": [
     [
      "3",
      "4",
      "4"
     ],
     [
      "5",
      "6",
      "10"
     ],
     [
      "8",
      "3",
      "13"
     ]
    ],
    "out": "13"
   },
   {
    "code": "def change(x):\n    if x > 2:\n        return x - 2\n    return x + 1\n\ntotal = 0\nfor n in [2, 6, 1, 3]:\n    total = total + change(n)\nprint(total)",
    "rows": [
     [
      "2",
      "3",
      "3"
     ],
     [
      "6",
      "4",
      "7"
     ],
     [
      "1",
      "2",
      "9"
     ],
     [
      "3",
      "1",
      "10"
     ]
    ],
    "out": "10"
   },
   {
    "code": "def change(x):\n    if x > 10:\n        return x - 10\n    return x + 1\n\ntotal = 0\nfor n in [10, 11, 0]:\n    total = total + change(n)\nprint(total)",
    "rows": [
     [
      "10",
      "11",
      "11"
     ],
     [
      "11",
      "1",
      "12"
     ],
     [
      "0",
      "1",
      "13"
     ]
    ],
    "out": "13"
   }
  ]
 }
];
