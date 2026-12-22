/**
 * Curated Interactive Problem Overviews & Test Cases
 * Original concise summaries and visual test-case walkthroughs for high-frequency classic problems.
 * For any problem without a curated entry here, QuestionDetailPage links directly to LeetCode without fabricating statements.
 */

export const PROBLEM_WALKTHROUGHS = {
  'two-sum': {
    keyConcept: 'Hash Map (Complement finding)',
    paragraphs: [
      "You're given a list of integers `nums` and a number `target`. Find the two different positions whose values add up to `target`, and return those two indices.",
      "Every input has exactly one answer. You can't use the same position twice, and you may return the two indices in any order.",
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [2, 7, 11, 15]\ntarget = 9',
        output: '[0, 1]',
        cells: ['2', '7', '11', '15'],
        highlight: [0, 1],
        formula: '2 + 7 = 9',
        explanation: 'Index 0 holds 2 and index 1 holds 7. They add up to 9, our target, so the answer is [0, 1].',
      },
      {
        label: 'Example 2',
        input: 'nums = [3, 2, 4]\ntarget = 6',
        output: '[1, 2]',
        cells: ['3', '2', '4'],
        highlight: [1, 2],
        formula: '2 + 4 = 6',
        explanation: 'Index 1 holds 2 and index 2 holds 4. Together they sum to 6, returning [1, 2].',
      },
      {
        label: 'Example 3',
        input: 'nums = [3, 3]\ntarget = 6',
        output: '[0, 1]',
        cells: ['3', '3'],
        highlight: [0, 1],
        formula: '3 + 3 = 6',
        explanation: 'Both positions hold 3 at distinct indices 0 and 1, summing to 6.',
      },
    ],
  },

  'best-time-to-buy-and-sell-stock': {
    keyConcept: 'Greedy (Maintaining Min-Price)',
    paragraphs: [
      'You are given an array `prices` where `prices[i]` is the price of a stock on the `i`-th day.',
      'Choose a single day to buy one stock and a later day in the future to sell it so that your profit is maximized. Return `0` if no profit is possible.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'prices = [7, 1, 5, 3, 6, 4]',
        output: '5',
        cells: ['7', '1', '5', '3', '6', '4'],
        highlight: [1, 4],
        formula: '6 - 1 = 5',
        explanation: 'Buy on day 1 (price = 1) and sell on day 4 (price = 6) for maximum profit 5.',
      },
      {
        label: 'Example 2',
        input: 'prices = [7, 6, 4, 3, 1]',
        output: '0',
        cells: ['7', '6', '4', '3', '1'],
        highlight: [],
        formula: 'max profit = 0',
        explanation: 'Prices strictly decrease every day, so no profitable transaction exists.',
      },
    ],
  },

  'next-permutation': {
    keyConcept: 'Lexicographical Pivot & Reverse',
    paragraphs: [
      'Given an integer array `nums`, rearrange its elements in-place into the lexicographically next greater permutation of numbers.',
      'If `nums` is already sorted in descending order (no greater permutation exists), rearrange it into the lowest possible ascending order.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [1, 2, 3]',
        output: '[1, 3, 2]',
        cells: ['1', '3', '2'],
        highlight: [1, 2],
        formula: '[1, 2, 3] → [1, 3, 2]',
        explanation: 'Pivot at index 1 (value 2), swap with 3, and keep suffix minimal.',
      },
      {
        label: 'Example 2',
        input: 'nums = [3, 2, 1]',
        output: '[1, 2, 3]',
        cells: ['1', '2', '3'],
        highlight: [0, 1, 2],
        formula: 'reversed → [1, 2, 3]',
        explanation: 'Array is already the largest permutation, so reversing yields the smallest.',
      },
      {
        label: 'Example 3',
        input: 'nums = [1, 1, 5]',
        output: '[1, 5, 1]',
        cells: ['1', '5', '1'],
        highlight: [1, 2],
        formula: '[1, 1, 5] → [1, 5, 1]',
        explanation: 'Swap index 1 (1) with index 2 (5) to get the next permutation.',
      },
    ],
  },

  'longest-substring-without-repeating-characters': {
    keyConcept: 'Hash Table + Sliding Window',
    paragraphs: [
      'Given a string `s`, find the length of the longest contiguous substring that contains no duplicate characters.',
      'Maintain a sliding window `[left, right]` and expand `right` while shrinking `left` past any repeated character.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 's = "abcabcbb"',
        output: '3',
        cells: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
        highlight: [0, 1, 2],
        formula: '"abc" → length 3',
        explanation: 'The longest unique-character substring is "abc" with length 3.',
      },
      {
        label: 'Example 2',
        input: 's = "bbbbb"',
        output: '1',
        cells: ['b', 'b', 'b', 'b', 'b'],
        highlight: [0],
        formula: '"b" → length 1',
        explanation: 'All characters are identical, so the longest unique window has length 1.',
      },
      {
        label: 'Example 3',
        input: 's = "pwwkew"',
        output: '3',
        cells: ['p', 'w', 'w', 'k', 'e', 'w'],
        highlight: [2, 3, 4],
        formula: '"wke" → length 3',
        explanation: '"wke" is a valid contiguous substring of length 3 ("pwke" is a subsequence, not contiguous).',
      },
    ],
  },

  'trapping-rain-water': {
    keyConcept: 'Two Pointers / Prefix-Suffix Max',
    paragraphs: [
      'Given `n` non-negative integers `height` representing an elevation map where each bar has width `1`, compute how much rainwater can be trapped after raining.',
      'At any index `i`, water trapped equals `min(maxLeft, maxRight) - height[i]`.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]',
        output: '6',
        cells: ['0', '1', '0', '2', '1', '0', '1', '3', '2', '1', '2', '1'],
        highlight: [2, 4, 5, 6, 9],
        formula: '1 + 1 + 2 + 1 + 1 = 6',
        explanation: '6 units of rainwater accumulate in the valleys between taller bars.',
      },
      {
        label: 'Example 2',
        input: 'height = [4, 2, 0, 3, 2, 5]',
        output: '9',
        cells: ['4', '2', '0', '3', '2', '5'],
        highlight: [1, 2, 3, 4],
        formula: '2 + 4 + 1 + 2 = 9',
        explanation: 'Bounded by height 4 on the left and 5 on the right, holding 9 total units.',
      },
    ],
  },

  'maximum-subarray': {
    keyConcept: "Kadane's Algorithm (1D DP)",
    paragraphs: [
      'Given an integer array `nums`, find the non-empty contiguous subarray with the largest sum and return its sum.',
      'Track the best sum ending at the current index: either extend the previous subarray or start fresh at `nums[i]`.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        output: '6',
        cells: ['-2', '1', '-3', '4', '-1', '2', '1', '-5', '4'],
        highlight: [3, 4, 5, 6],
        formula: '4 + (-1) + 2 + 1 = 6',
        explanation: 'The subarray [4, -1, 2, 1] produces the largest sum 6.',
      },
      {
        label: 'Example 2',
        input: 'nums = [1]',
        output: '1',
        cells: ['1'],
        highlight: [0],
        formula: 'sum = 1',
        explanation: 'Single-element array has maximum subarray sum 1.',
      },
      {
        label: 'Example 3',
        input: 'nums = [5, 4, -1, 7, 8]',
        output: '23',
        cells: ['5', '4', '-1', '7', '8'],
        highlight: [0, 1, 2, 3, 4],
        formula: '5 + 4 - 1 + 7 + 8 = 23',
        explanation: 'Taking the entire array gives the maximum sum 23.',
      },
    ],
  },

  'merge-intervals': {
    keyConcept: 'Sort by Start + Linear Sweep',
    paragraphs: [
      'Given an array of intervals `intervals[i] = [start_i, end_i]`, merge all overlapping intervals and return an array of the non-overlapping intervals covering all input ranges.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]',
        output: '[[1, 6], [8, 10], [15, 18]]',
        cells: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
        highlight: [0, 1],
        formula: '[1, 3] ∪ [2, 6] = [1, 6]',
        explanation: 'Intervals [1, 3] and [2, 6] overlap at [2, 3], merging into [1, 6].',
      },
      {
        label: 'Example 2',
        input: 'intervals = [[1, 4], [4, 5]]',
        output: '[[1, 5]]',
        cells: ['[1,4]', '[4,5]'],
        highlight: [0, 1],
        formula: '[1, 4] ∪ [4, 5] = [1, 5]',
        explanation: 'Intervals touching at endpoint 4 are considered overlapping and merge into [1, 5].',
      },
    ],
  },

  'valid-parentheses': {
    keyConcept: 'Stack Bracket Matching',
    paragraphs: [
      'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, and `]`, determine whether the input brackets are properly closed and nested in the correct order.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 's = "()"',
        output: 'true',
        cells: ['(', ')'],
        highlight: [0, 1],
        formula: 'stack empty → true',
        explanation: 'Opening "(" matches closing ")".',
      },
      {
        label: 'Example 2',
        input: 's = "()[]{}"',
        output: 'true',
        cells: ['(', ')', '[', ']', '{', '}'],
        highlight: [0, 1, 2, 3, 4, 5],
        formula: 'all pairs matched → true',
        explanation: 'Each bracket closes cleanly in valid order.',
      },
      {
        label: 'Example 3',
        input: 's = "(]"',
        output: 'false',
        cells: ['(', ']'],
        highlight: [1],
        formula: '"(" ≠ "]" → false',
        explanation: 'Closing "]" does not match top of stack "(".',
      },
    ],
  },

  '3sum': {
    keyConcept: 'Sorting + Two Pointers',
    paragraphs: [
      'Given an integer array `nums`, return all unique triplets `[nums[i], nums[j], nums[k]]` with distinct indices such that `nums[i] + nums[j] + nums[k] == 0`.',
      'Sort the array first, fix one number, and scan the remaining range with two pointers while skipping duplicate values.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [-1, 0, 1, 2, -1, -4]',
        output: '[[-1, -1, 2], [-1, 0, 1]]',
        cells: ['-4', '-1', '-1', '0', '1', '2'],
        highlight: [1, 3, 4],
        formula: '-1 + 0 + 1 = 0',
        explanation: 'After sorting, unique triplets summing to 0 are [-1, -1, 2] and [-1, 0, 1].',
      },
      {
        label: 'Example 2',
        input: 'nums = [0, 1, 1]',
        output: '[]',
        cells: ['0', '1', '1'],
        highlight: [],
        formula: '0 + 1 + 1 = 2 ≠ 0',
        explanation: 'The only triplet sums to 2, so no valid triplet exists.',
      },
      {
        label: 'Example 3',
        input: 'nums = [0, 0, 0]',
        output: '[[0, 0, 0]]',
        cells: ['0', '0', '0'],
        highlight: [0, 1, 2],
        formula: '0 + 0 + 0 = 0',
        explanation: 'The single triplet [0, 0, 0] sums to 0.',
      },
    ],
  },

  'product-of-array-except-self': {
    keyConcept: 'Prefix & Suffix Products (O(1) Extra Space)',
    paragraphs: [
      'Given an integer array `nums`, return an array `answer` where `answer[i]` equals the product of every element of `nums` except `nums[i]`.',
      'Solve it in `O(n)` time without using division.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [1, 2, 3, 4]',
        output: '[24, 12, 8, 6]',
        cells: ['24', '12', '8', '6'],
        highlight: [0, 1, 2, 3],
        formula: 'prefix × suffix',
        explanation: 'Index 0: 2×3×4 = 24; Index 1: 1×3×4 = 12; Index 2: 1×2×4 = 8; Index 3: 1×2×3 = 6.',
      },
      {
        label: 'Example 2',
        input: 'nums = [-1, 1, 0, -3, 3]',
        output: '[0, 0, 9, 0, 0]',
        cells: ['0', '0', '9', '0', '0'],
        highlight: [2],
        formula: '(-1)×1×(-3)×3 = 9',
        explanation: 'Every position except index 2 includes the zero, while index 2 equals 9.',
      },
    ],
  },

  'container-with-most-water': {
    keyConcept: 'Greedy Two Pointers',
    paragraphs: [
      'Given an integer array `height` of length `n`, pick two vertical lines `i` and `j` that together with the x-axis form a container holding the maximum amount of water.',
      'Area equals `(j - i) * min(height[i], height[j])`. Move the shorter pointer inward each step.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]',
        output: '49',
        cells: ['1', '8', '6', '2', '5', '4', '8', '3', '7'],
        highlight: [1, 8],
        formula: '(8 - 1) × min(8, 7) = 49',
        explanation: 'Lines at index 1 (height 8) and index 8 (height 7) hold 7 × 7 = 49.',
      },
      {
        label: 'Example 2',
        input: 'height = [1, 1]',
        output: '1',
        cells: ['1', '1'],
        highlight: [0, 1],
        formula: '1 × 1 = 1',
        explanation: 'Width 1 times height 1 yields area 1.',
      },
    ],
  },

  'subarray-sum-equals-k': {
    keyConcept: 'Prefix Sum + Hash Map Frequency',
    paragraphs: [
      'Given an array of integers `nums` and an integer `k`, return the total number of contiguous subarrays whose elements sum to `k`.',
      'Store how many times each prefix sum has appeared so far and add `freq[prefix - k]` at each step.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [1, 1, 1]\nk = 2',
        output: '2',
        cells: ['1', '1', '1'],
        highlight: [0, 1],
        formula: '[1,1] at (0..1) & (1..2)',
        explanation: 'Two contiguous subarrays sum to 2.',
      },
      {
        label: 'Example 2',
        input: 'nums = [1, 2, 3]\nk = 3',
        output: '2',
        cells: ['1', '2', '3'],
        highlight: [0, 1],
        formula: '[1, 2] and [3]',
        explanation: 'Both [1, 2] and [3] sum to k = 3.',
      },
    ],
  },

  'number-of-islands': {
    keyConcept: 'Grid DFS / BFS Connected Components',
    paragraphs: [
      'Given an `m × n` 2D grid `grid` of `"1"` (land) and `"0"` (water), count the total number of islands.',
      'An island is surrounded by water and formed by connecting adjacent land cells horizontally or vertically.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'grid = [\n  ["1","1","1","1","0"],\n  ["1","1","0","1","0"],\n  ["1","1","0","0","0"],\n  ["0","0","0","0","0"]\n]',
        output: '1',
        formula: '1 connected land component',
        explanation: 'All "1" cells are orthogonally connected into a single island.',
      },
      {
        label: 'Example 2',
        input: 'grid = [\n  ["1","1","0","0","0"],\n  ["1","1","0","0","0"],\n  ["0","0","1","0","0"],\n  ["0","0","0","1","1"]\n]',
        output: '3',
        formula: '3 separate islands',
        explanation: 'Top-left 2×2 block, middle single cell, and bottom-right pair form 3 islands.',
      },
    ],
  },

  'lru-cache': {
    keyConcept: 'Hash Map + Doubly Linked List (O(1) Get/Put)',
    paragraphs: [
      'Design a data structure following Least Recently Used (LRU) eviction with `O(1)` average time for both `get(key)` and `put(key, value)`.',
      'When capacity is full and a new key is inserted, evict the least recently accessed key before inserting.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'LRUCache(2)\nput(1,1), put(2,2), get(1)\nput(3,3), get(2), put(4,4)\nget(1), get(3), get(4)',
        output: '[null, null, null, 1, null, -1, null, -1, 3, 4]',
        formula: 'capacity = 2',
        explanation: 'put(3,3) evicts key 2; put(4,4) evicts key 1. Only keys 3 and 4 remain.',
      },
    ],
  },

  'climbing-stairs': {
    keyConcept: '1D Fibonacci Dynamic Programming',
    paragraphs: [
      'You are climbing a staircase with `n` steps. Each move climbs either `1` or `2` steps.',
      'Return the total number of distinct ways to reach the top.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'n = 2',
        output: '2',
        cells: ['1', '2'],
        highlight: [0, 1],
        formula: 'ways(2) = 2',
        explanation: 'Two ways: (1 + 1) or (2).',
      },
      {
        label: 'Example 2',
        input: 'n = 3',
        output: '3',
        cells: ['1', '2', '3'],
        highlight: [0, 1, 2],
        formula: 'ways(3) = ways(2) + ways(1) = 3',
        explanation: 'Three ways: (1+1+1), (1+2), and (2+1).',
      },
    ],
  },

  'coin-change': {
    keyConcept: 'Unbounded Knapsack (Bottom-Up DP)',
    paragraphs: [
      'Given an array of coin denominations `coins` and an integer `amount`, return the fewest coins required to make up `amount`, or `-1` if impossible.',
      'Assume an unlimited supply of each coin denomination.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'coins = [1, 2, 5]\namount = 11',
        output: '3',
        cells: ['5', '5', '1'],
        highlight: [0, 1, 2],
        formula: '5 + 5 + 1 = 11',
        explanation: 'Minimum 3 coins needed: two 5s and one 1.',
      },
      {
        label: 'Example 2',
        input: 'coins = [2]\namount = 3',
        output: '-1',
        cells: ['2'],
        highlight: [],
        formula: 'impossible → -1',
        explanation: 'Odd amount 3 cannot be formed using only 2-unit coins.',
      },
      {
        label: 'Example 3',
        input: 'coins = [1]\namount = 0',
        output: '0',
        cells: [],
        highlight: [],
        formula: 'amount 0 → 0 coins',
        explanation: 'Zero coins are required to reach amount 0.',
      },
    ],
  },

  'house-robber': {
    keyConcept: '1D DP (Take vs Skip)',
    paragraphs: [
      'Given an integer array `nums` representing cash in each house along a street, return the maximum total money you can collect without robbing two adjacent houses.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [1, 2, 3, 1]',
        output: '4',
        cells: ['1', '2', '3', '1'],
        highlight: [0, 2],
        formula: '1 + 3 = 4',
        explanation: 'Rob house 0 (1) and house 2 (3) for total 4.',
      },
      {
        label: 'Example 2',
        input: 'nums = [2, 7, 9, 3, 1]',
        output: '12',
        cells: ['2', '7', '9', '3', '1'],
        highlight: [0, 2, 4],
        formula: '2 + 9 + 1 = 12',
        explanation: 'Rob houses 0, 2, and 4 for maximum total 12.',
      },
    ],
  },

  'binary-search': {
    keyConcept: 'Classic Binary Search (O(log n))',
    paragraphs: [
      'Given a sorted ascending integer array `nums` and an integer `target`, return the index of `target` in `O(log n)` runtime, or `-1` if it is not present.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [-1, 0, 3, 5, 9, 12]\ntarget = 9',
        output: '4',
        cells: ['-1', '0', '3', '5', '9', '12'],
        highlight: [4],
        formula: 'nums[4] == 9',
        explanation: '9 is located at index 4.',
      },
      {
        label: 'Example 2',
        input: 'nums = [-1, 0, 3, 5, 9, 12]\ntarget = 2',
        output: '-1',
        cells: ['-1', '0', '3', '5', '9', '12'],
        highlight: [],
        formula: 'not found → -1',
        explanation: '2 does not appear in nums, returning -1.',
      },
    ],
  },

  'search-in-rotated-sorted-array': {
    keyConcept: 'Modified Binary Search (Sorted Half Check)',
    paragraphs: [
      'Given an array `nums` of distinct integers sorted in ascending order and rotated at an unknown pivot, search for `target` in `O(log n)` time and return its index or `-1`.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [4, 5, 6, 7, 0, 1, 2]\ntarget = 0',
        output: '4',
        cells: ['4', '5', '6', '7', '0', '1', '2'],
        highlight: [4],
        formula: 'nums[4] == 0',
        explanation: 'Target 0 is found at index 4.',
      },
      {
        label: 'Example 2',
        input: 'nums = [4, 5, 6, 7, 0, 1, 2]\ntarget = 3',
        output: '-1',
        cells: ['4', '5', '6', '7', '0', '1', '2'],
        highlight: [],
        formula: 'not found → -1',
        explanation: '3 is absent from the array.',
      },
    ],
  },

  'reverse-linked-list': {
    keyConcept: 'Iterative / Recursive Pointer Reversal',
    paragraphs: [
      'Given the `head` of a singly linked list, reverse the pointers so the list goes from tail to head, and return the new head.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'head = [1, 2, 3, 4, 5]',
        output: '[5, 4, 3, 2, 1]',
        cells: ['5', '4', '3', '2', '1'],
        highlight: [0, 4],
        formula: '1→2→3→4→5 becomes 5→4→3→2→1',
        explanation: 'Each node next pointer is reversed to point to its predecessor.',
      },
      {
        label: 'Example 2',
        input: 'head = [1, 2]',
        output: '[2, 1]',
        cells: ['2', '1'],
        highlight: [0, 1],
        formula: '1→2 becomes 2→1',
        explanation: 'Reversing two nodes swaps head and tail.',
      },
    ],
  },

  'merge-two-sorted-lists': {
    keyConcept: 'Dummy Head + Two-List Merge',
    paragraphs: [
      'Given the heads of two sorted linked lists `list1` and `list2`, splice their nodes together into one sorted linked list and return its head.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'list1 = [1, 2, 4]\nlist2 = [1, 3, 4]',
        output: '[1, 1, 2, 3, 4, 4]',
        cells: ['1', '1', '2', '3', '4', '4'],
        highlight: [0, 1, 2, 3, 4, 5],
        formula: 'sorted splice',
        explanation: 'Comparing heads iteratively yields [1, 1, 2, 3, 4, 4].',
      },
      {
        label: 'Example 2',
        input: 'list1 = []\nlist2 = [0]',
        output: '[0]',
        cells: ['0'],
        highlight: [0],
        formula: 'result = [0]',
        explanation: 'When one list is empty, return the other list directly.',
      },
    ],
  },

  'linked-list-cycle': {
    keyConcept: "Floyd's Tortoise & Hare (Fast/Slow Pointers)",
    paragraphs: [
      'Given `head`, the head of a linked list, determine whether the list contains a cycle where a node `next` pointer reaches an earlier node.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'head = [3, 2, 0, -4]\npos = 1',
        output: 'true',
        cells: ['3', '2', '0', '-4'],
        highlight: [1, 3],
        formula: 'tail (-4) → index 1 (2)',
        explanation: 'Slow and fast pointers eventually meet inside the cycle.',
      },
      {
        label: 'Example 2',
        input: 'head = [1]\npos = -1',
        output: 'false',
        cells: ['1'],
        highlight: [],
        formula: 'next == null → false',
        explanation: 'Fast pointer reaches null, proving no cycle exists.',
      },
    ],
  },

  'invert-binary-tree': {
    keyConcept: 'DFS / BFS Child Swap',
    paragraphs: [
      'Given the `root` of a binary tree, swap the left and right subtrees of every node recursively (or level-by-level) and return the inverted root.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'root = [4, 2, 7, 1, 3, 6, 9]',
        output: '[4, 7, 2, 9, 6, 3, 1]',
        cells: ['4', '7', '2', '9', '6', '3', '1'],
        highlight: [1, 2],
        formula: 'swap(left, right) at each node',
        explanation: 'Mirrors the entire binary tree horizontally.',
      },
    ],
  },

  'maximum-depth-of-binary-tree': {
    keyConcept: 'Recursive DFS Depth (1 + max(L, R))',
    paragraphs: [
      'Given the `root` of a binary tree, return its maximum depth — the number of nodes along the longest path from the root down to the farthest leaf.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '3',
        cells: ['3', '20', '15'],
        highlight: [0, 1, 2],
        formula: '3 → 20 → 15 (depth = 3)',
        explanation: 'Longest root-to-leaf path contains 3 nodes.',
      },
    ],
  },

  'binary-tree-level-order-traversal': {
    keyConcept: 'Queue BFS Level-by-Level',
    paragraphs: [
      'Given the `root` of a binary tree, return the level order traversal of its node values grouped from left to right, level by level.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '[[3], [9, 20], [15, 7]]',
        formula: 'Level 0: [3], Level 1: [9, 20], Level 2: [15, 7]',
        explanation: 'Process queue size per level to group nodes cleanly.',
      },
    ],
  },

  'lowest-common-ancestor-of-a-binary-tree': {
    keyConcept: 'Post-Order DFS Return Match',
    paragraphs: [
      'Given a binary tree `root` and two nodes `p` and `q` inside it, return their Lowest Common Ancestor (LCA) — the deepest node that has both `p` and `q` as descendants.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]\np = 5, q = 1',
        output: '3',
        cells: ['5', '3', '1'],
        highlight: [1],
        formula: 'LCA(5, 1) = 3',
        explanation: '5 is in left subtree and 1 is in right subtree of root 3.',
      },
      {
        label: 'Example 2',
        input: 'root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]\np = 5, q = 4',
        output: '5',
        cells: ['5', '2', '4'],
        highlight: [0],
        formula: 'LCA(5, 4) = 5',
        explanation: 'A node is allowed to be a descendant of itself, so 5 is the LCA.',
      },
    ],
  },

  'course-schedule': {
    keyConcept: "Directed Graph Cycle Detection (Kahn's BFS / DFS)",
    paragraphs: [
      'There are `numCourses` courses labeled `0` to `numCourses - 1` and a list of prerequisite pairs `[a, b]` meaning you must take `b` before `a`.',
      'Return `true` if it is possible to finish all courses (i.e., the prerequisite graph has no directed cycle).',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'numCourses = 2\nprerequisites = [[1, 0]]',
        output: 'true',
        cells: ['0', '1'],
        highlight: [0, 1],
        formula: '0 → 1 (DAG)',
        explanation: 'Take course 0 first, then course 1.',
      },
      {
        label: 'Example 2',
        input: 'numCourses = 2\nprerequisites = [[1, 0], [0, 1]]',
        output: 'false',
        cells: ['0', '1'],
        highlight: [0, 1],
        formula: '0 ⇄ 1 (cycle)',
        explanation: 'Cyclic dependency prevents completing either course.',
      },
    ],
  },

  'kth-largest-element-in-an-array': {
    keyConcept: 'Min-Heap of Size k / Quickselect',
    paragraphs: [
      'Given an integer array `nums` and an integer `k`, return the `k`-th largest element in sorted order (note: not the `k`-th distinct element).',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [3, 2, 1, 5, 6, 4]\nk = 2',
        output: '5',
        cells: ['1', '2', '3', '4', '5', '6'],
        highlight: [4],
        formula: '2nd largest = 5',
        explanation: 'Sorted descending: [6, 5, 4, 3, 2, 1], where index 1 (2nd) is 5.',
      },
      {
        label: 'Example 2',
        input: 'nums = [3, 2, 3, 1, 2, 4, 5, 5, 6]\nk = 4',
        output: '4',
        cells: ['1', '2', '2', '3', '3', '4', '5', '5', '6'],
        highlight: [5],
        formula: '4th largest = 4',
        explanation: 'Duplicates count separately: [6, 5, 5, 4, ...], so the 4th largest is 4.',
      },
    ],
  },

  'top-k-frequent-elements': {
    keyConcept: 'Frequency Map + Bucket Sort / Heap',
    paragraphs: [
      'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements in any order.',
      'Aim for better than `O(n log n)` time using bucket sort or a size-`k` min-heap.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums = [1, 1, 1, 2, 2, 3]\nk = 2',
        output: '[1, 2]',
        cells: ['1 (×3)', '2 (×2)', '3 (×1)'],
        highlight: [0, 1],
        formula: 'top 2 → [1, 2]',
        explanation: '1 appears 3 times and 2 appears 2 times.',
      },
      {
        label: 'Example 2',
        input: 'nums = [1]\nk = 1',
        output: '[1]',
        cells: ['1 (×1)'],
        highlight: [0],
        formula: 'top 1 → [1]',
        explanation: 'Only element 1 appears once.',
      },
    ],
  },

  'group-anagrams': {
    keyConcept: 'Canonical Key Hash Map',
    paragraphs: [
      'Given an array of strings `strs`, group words that are anagrams of each other together and return the grouped lists in any order.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'strs = ["eat", "tea", "tan", "ate", "nat", "bat"]',
        output: '[["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]',
        formula: 'key("eat") = key("tea") = key("ate") = "aet"',
        explanation: 'Strings sharing the same sorted signature or 26-letter frequency count belong together.',
      },
    ],
  },

  'valid-anagram': {
    keyConcept: '26-Letter Frequency Count',
    paragraphs: [
      'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s` (uses the exact same characters with identical frequencies) and `false` otherwise.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 's = "anagram"\nt = "nagaram"',
        output: 'true',
        formula: 'identical letter counts → true',
        explanation: 'Both strings contain 3×a, 1×g, 1×m, 1×n, 1×r.',
      },
      {
        label: 'Example 2',
        input: 's = "rat"\nt = "car"',
        output: 'false',
        formula: '"t" ≠ "c" → false',
        explanation: 'Character frequencies do not match.',
      },
    ],
  },

  'rotate-image': {
    keyConcept: 'Transpose + Reverse Rows (In-Place)',
    paragraphs: [
      'Given an `n × n` 2D `matrix` representing an image, rotate the matrix by `90` degrees clockwise strictly in-place without allocating a second matrix.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]',
        output: '[[7,4,1],[8,5,2],[9,6,3]]',
        formula: 'transpose → reverse each row',
        explanation: 'Swapping across the main diagonal then reversing rows rotates 90° clockwise.',
      },
    ],
  },

  'median-of-two-sorted-arrays': {
    keyConcept: 'Binary Search on Partition',
    paragraphs: [
      'Given two sorted arrays `nums1` and `nums2` of sizes `m` and `n`, return the median of the combined sorted elements in `O(log(min(m, n)))` time.',
    ],
    examples: [
      {
        label: 'Example 1',
        input: 'nums1 = [1, 3]\nnums2 = [2]',
        output: '2.0',
        cells: ['1', '2', '3'],
        highlight: [1],
        formula: 'merged = [1, 2, 3] → median 2.0',
        explanation: 'Middle element of length-3 merged array is 2.',
      },
      {
        label: 'Example 2',
        input: 'nums1 = [1, 2]\nnums2 = [3, 4]',
        output: '2.5',
        cells: ['1', '2', '3', '4'],
        highlight: [1, 2],
        formula: '(2 + 3) / 2 = 2.5',
        explanation: 'Even total length averages the two middle values 2 and 3.',
      },
    ],
  },
};
