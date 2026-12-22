/**
 * Maintainable 15-Category DSA Topic Mapping Configuration
 * Maps all 174 original dataset topic tags into exactly 15 structured main categories.
 *
 * Rules:
 * - Every original dataset tag is preserved on each question as metadata.
 * - A question may appear in multiple relevant main categories when its original tags justify it.
 * - Questions with no original topic tags (42 questions) are NOT placed in a 16th main category;
 *   they remain accessible via the clearly labeled "Unclassified (No Topic Tag)" filter/section.
 */

export const MAIN_CATEGORIES = [
  {
    id: 'arrays-matrices',
    order: 1,
    name: 'Arrays & Matrices',
    shortName: 'Arrays & Matrices',
    description: 'Arrays, 2D grids, prefix sums, simulation, and sweep line techniques.',
    tags: [
      'Array',
      'Matrix',
      'Prefix Sum',
      'Simulation',
      'Sweep Line',
      'Boyer–Moore Majority Vote Algorithm',
    ],
  },
  {
    id: 'strings',
    order: 2,
    name: 'Strings',
    shortName: 'Strings',
    description: 'String manipulation, pattern matching, palindromes, and rolling string search.',
    tags: [
      'String',
      'String Matching',
      'Knuth–Morris–Pratt Algorithm',
      'Z Algorithm',
      'Boyer–Moore String-Search Algorithm',
      'Manacher',
      'Bracket Sequences',
      'Lexicographically Minimal String Rotation',
      'Lyndon Factorization',
    ],
  },
  {
    id: 'hashing',
    order: 3,
    name: 'Hashing',
    shortName: 'Hashing',
    description: 'Hash tables, frequency counting, hash functions, and rolling hashes.',
    tags: [
      'Hash Table',
      'Counting',
      'Hash Function',
      'Rolling Hash',
    ],
  },
  {
    id: 'two-pointers-sliding-window',
    order: 4,
    name: 'Two Pointers & Sliding Window',
    shortName: 'Two Pointers & Window',
    description: 'Fast/slow pointers, converging indices, and fixed/variable sliding windows.',
    tags: [
      'Two Pointers',
      'Sliding Window',
    ],
  },
  {
    id: 'searching-sorting',
    order: 5,
    name: 'Searching & Sorting',
    shortName: 'Searching & Sorting',
    description: 'Binary search, ternary search, sorting algorithms, and order-statistic selection.',
    tags: [
      'Binary Search',
      'Sorting',
      'Sort',
      'Merge Sort',
      'Quicksort',
      'Quickselect',
      'Counting Sort',
      'Bucket Sort',
      'Radix Sort',
      'Bubble Sort',
      'Timsort',
      'Tournament Sort',
      'Ternary Search',
      'Meet in the Middle',
    ],
  },
  {
    id: 'linked-lists',
    order: 6,
    name: 'Linked Lists',
    shortName: 'Linked Lists',
    description: 'Singly and doubly linked lists, cycle detection, and pointer rewiring.',
    tags: [
      'Linked List',
      'Doubly-Linked List',
      "Floyd's Cycle Finding Algorithm",
    ],
  },
  {
    id: 'stacks-queues',
    order: 7,
    name: 'Stacks & Queues',
    shortName: 'Stacks & Queues',
    description: 'Stacks, queues, deques, monotonic stacks, and monotonic queues.',
    tags: [
      'Stack',
      'Queue',
      'Monotonic Stack',
      'Monotonic Queue',
    ],
  },
  {
    id: 'recursion-backtracking',
    order: 8,
    name: 'Recursion & Backtracking',
    shortName: 'Recursion & Backtrack',
    description: 'Recursive decomposition, divide & conquer, enumeration, and constraint backtracking.',
    tags: [
      'Recursion',
      'Backtracking',
      'Divide and Conquer',
      'Enumeration',
      'Brute-Force Search',
      'Algorithm X',
      'Dancing Links',
    ],
  },
  {
    id: 'trees-bst',
    order: 9,
    name: 'Trees & Binary Search Trees',
    shortName: 'Trees & BST',
    description: 'Binary trees, BSTs, LCA, binary lifting, tree traversals, and tree DP.',
    tags: [
      'Tree',
      'Binary Tree',
      'Binary Search Tree',
      'Lowest Common Ancestor',
      'Binary Lifting',
      'Cartesian Tree',
      'DP on Trees',
    ],
  },
  {
    id: 'graphs',
    order: 10,
    name: 'Graphs',
    shortName: 'Graphs',
    description: 'DFS/BFS, topological sort, shortest paths, union-find, MST, SCC, and network flow.',
    tags: [
      'Graph Theory',
      'Depth-First Search',
      'Breadth-First Search',
      'Union-Find',
      'Topological Sort',
      'Shortest Path',
      'Directed Acyclic Graph',
      "Dijkstra's Algorithm",
      'Bellman–Ford Algorithm',
      'Floyd–Warshall Algorithm',
      'Bidirectional Search',
      '0-1 BFS',
      'A* Search',
      'Heuristic Search',
      'Bipartite Graph',
      'Graph Coloring',
      'Minimum Spanning Tree',
      "Kruskal's Algorithm",
      "Prim's Algorithm",
      "Borůvka's Algorithm",
      'Strongly Connected Component',
      "Tarjan's SCC Algorithm",
      "Kosaraju's Algorithm",
      'Articulation Point',
      'Biconnected Component',
      'Bridge (Graph)',
      'Eulerian Path',
      'Eulerian Circuit',
      'Eulerian Graph',
      'Semi-Eulerian Graph',
      'Hamiltonian Path',
      'Flow Network',
      'Maximum Flow',
      'Minimum Cut',
      'Minimum-Cost Flow',
      "Dinic's Algorithm",
      'Edmonds–Karp Algorithm',
      'Push-Relabel Algorithm',
      'MPM Algorithm',
      'Successive Shortest Path Algorithm',
      'Matching (Graph)',
      'Maximum Matching',
      'Perfect Matching',
      'Hungarian Algorithm',
      'K Shortest Path',
      'Planar Graph',
    ],
  },
  {
    id: 'greedy',
    order: 11,
    name: 'Greedy Algorithms',
    shortName: 'Greedy',
    description: 'Locally optimal choice strategies, interval scheduling, and exchange arguments.',
    tags: [
      'Greedy',
    ],
  },
  {
    id: 'dynamic-programming',
    order: 12,
    name: 'Dynamic Programming',
    shortName: 'Dynamic Programming',
    description: 'Memoization, tabulation, knapsack variants, LIS/LCS, and bitmask DP.',
    tags: [
      'Dynamic Programming',
      'Memoization',
      'Knapsack Problem',
      '0-1 Knapsack',
      'Complete Knapsack',
      'Mixed Knapsack',
      'Multiple Knapsack',
      'Longest Increasing Subsequence',
      'Longest Common Subsequence',
    ],
  },
  {
    id: 'heaps-priority-queues',
    order: 13,
    name: 'Heaps & Priority Queues',
    shortName: 'Heaps & PQ',
    description: 'Min/max heaps, priority queues, top-K patterns, and streaming order maintenance.',
    tags: [
      'Heap (Priority Queue)',
      'Heap',
      'Data Stream',
    ],
  },
  {
    id: 'tries-advanced-ds',
    order: 14,
    name: 'Tries & Advanced Data Structures',
    shortName: 'Tries & Advanced DS',
    description: 'Tries, segment trees, Fenwick trees, ordered sets, suffix structures, and system/DS design.',
    tags: [
      'Trie',
      'Segment Tree',
      'Binary Indexed Tree',
      'Ordered Set',
      'Design',
      'Iterator',
      'Sparse Table',
      'Range Minimum/Maximum Query',
      'Sqrt Decomposition',
      'Suffix Array',
      'Suffix Automaton',
      'Suffix Tree',
      'Aho–Corasick Algorithm',
      'Treap',
      'Splay Tree',
      'Persistent Data Structure',
      'K-D Tree',
    ],
  },
  {
    id: 'math-bit-misc',
    order: 15,
    name: 'Math, Bit Manipulation & Miscellaneous',
    shortName: 'Math, Bits & Misc',
    description: 'Number theory, bitmasks, geometry, combinatorics, game theory, SQL/database, concurrency, and shell.',
    tags: [
      'Math',
      'Bit Manipulation',
      'Bitmask',
      'Number Theory',
      'Combinatorics',
      'Geometry',
      'Polygons',
      'Convex Hull',
      'Minimum Enclosing Circle',
      'Nearest Pair of Points',
      'Triangulation',
      'Greatest Common Divisor',
      'Least Common Multiple',
      'Euclidean Algorithm',
      'Extended Euclidean Algorithm',
      "Bézout's Lemma",
      'Prime Factorization',
      'Primality Test',
      'Prime Number Sieve',
      'Sieve Theory',
      "Fermat's Little Theorem",
      "Euler's Theorem",
      "Euler's Totient Function",
      'Pigeonhole Principle',
      'Inclusion-Exclusion Principle',
      'Linear Algebra',
      "Newton's Method",
      'Probability and Statistics',
      'Randomized',
      'Reservoir Sampling',
      'Rejection Sampling',
      'Game Theory',
      'Minimax',
      'Zero-Sum Game',
      'Impartial Game',
      'Nim Game',
      'Sprague–Grundy Theorem',
      'Brainteaser',
      'Interactive',
      'Database',
      'Concurrency',
      'Shell',
    ],
  },
];

// Build fast reverse lookup: original tag name -> array of main category ids
export const TAG_TO_CATEGORY_IDS = (() => {
  const map = new Map();
  for (const cat of MAIN_CATEGORIES) {
    for (const tag of cat.tags) {
      if (!map.has(tag)) map.set(tag, []);
      map.get(tag).push(cat.id);
    }
  }
  return map;
})();

export const CATEGORY_BY_ID = new Map(MAIN_CATEGORIES.map((c) => [c.id, c]));

/**
 * Returns the main category IDs for a given array of original topic tag names.
 * Guaranteed unique IDs preserving MAIN_CATEGORIES order.
 */
export function mapTagsToCategoryIds(tagNames) {
  if (!Array.isArray(tagNames) || tagNames.length === 0) return [];
  const seen = new Set();
  for (const tag of tagNames) {
    const ids = TAG_TO_CATEGORY_IDS.get(tag);
    if (ids) {
      for (const id of ids) seen.add(id);
    }
  }
  return MAIN_CATEGORIES.filter((c) => seen.has(c.id)).map((c) => c.id);
}
