// Generated from docs/specs/learning-templates.md (DSA). Keep in sync;
// bump `version` when the content changes (ADR-0001).
import type { RoadmapTemplate } from './schema'

export const dsa: RoadmapTemplate = {
  id: 'dsa',
  version: 1,
  title: 'DSA',
  description:
    'Coding-interview data structures and algorithms, ordered by problem pattern. Exercises are free LeetCode problems, mostly Easy and Medium.',
  topics: [
    {
      title: 'Big-O & Complexity',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Algorithms study cheatsheet',
          url: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
        },
        {
          kind: 'read',
          title: 'Big-O Cheat Sheet',
          url: 'https://www.bigocheatsheet.com/',
        },
        {
          kind: 'video',
          title: 'Big-O Notation — For Coding Interviews (NeetCode)',
          url: 'https://www.youtube.com/watch?v=BgLTDT03QtU',
          source: 'YouTube',
        },
        {
          kind: 'read',
          title: 'MIT 6.006 Introduction to Algorithms (OCW, full course)',
          url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
        },
        {
          kind: 'read',
          title: 'NeetCode roadmap (problem list by pattern)',
          url: 'https://neetcode.io/roadmap',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Arrays & Hashing',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Array',
          url: 'https://www.techinterviewhandbook.org/algorithms/array/',
        },
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Hash table',
          url: 'https://www.techinterviewhandbook.org/algorithms/hash-table/',
        },
        {
          kind: 'video',
          title: 'Data Structures Easy to Advanced (freeCodeCamp)',
          url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
          source: 'YouTube',
        },
        {
          kind: 'exercise',
          title: 'Two Sum',
          url: 'https://leetcode.com/problems/two-sum/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Contains Duplicate',
          url: 'https://leetcode.com/problems/contains-duplicate/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Group Anagrams',
          url: 'https://leetcode.com/problems/group-anagrams/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Top K Frequent Elements',
          url: 'https://leetcode.com/problems/top-k-frequent-elements/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Product of Array Except Self',
          url: 'https://leetcode.com/problems/product-of-array-except-self/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Two Pointers',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: String',
          url: 'https://www.techinterviewhandbook.org/algorithms/string/',
        },
        {
          kind: 'exercise',
          title: 'Valid Palindrome',
          url: 'https://leetcode.com/problems/valid-palindrome/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: '3Sum',
          url: 'https://leetcode.com/problems/3sum/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Container With Most Water',
          url: 'https://leetcode.com/problems/container-with-most-water/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Sliding Window',
      materials: [
        {
          kind: 'exercise',
          title: 'Best Time to Buy and Sell Stock',
          url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Longest Substring Without Repeating Characters',
          url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Minimum Window Substring',
          url: 'https://leetcode.com/problems/minimum-window-substring/',
          source: 'LeetCode',
          meta: 'Hard',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Stack',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Stack',
          url: 'https://www.techinterviewhandbook.org/algorithms/stack/',
        },
        {
          kind: 'exercise',
          title: 'Valid Parentheses',
          url: 'https://leetcode.com/problems/valid-parentheses/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Min Stack',
          url: 'https://leetcode.com/problems/min-stack/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Daily Temperatures',
          url: 'https://leetcode.com/problems/daily-temperatures/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Binary Search',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Sorting and searching',
          url: 'https://www.techinterviewhandbook.org/algorithms/sorting-searching/',
        },
        {
          kind: 'exercise',
          title: 'Binary Search',
          url: 'https://leetcode.com/problems/binary-search/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Koko Eating Bananas',
          url: 'https://leetcode.com/problems/koko-eating-bananas/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Search in Rotated Sorted Array',
          url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Linked List',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Linked list',
          url: 'https://www.techinterviewhandbook.org/algorithms/linked-list/',
        },
        {
          kind: 'exercise',
          title: 'Reverse Linked List',
          url: 'https://leetcode.com/problems/reverse-linked-list/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Merge Two Sorted Lists',
          url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Linked List Cycle',
          url: 'https://leetcode.com/problems/linked-list-cycle/',
          source: 'LeetCode',
          meta: 'Easy',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Trees',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Tree',
          url: 'https://www.techinterviewhandbook.org/algorithms/tree/',
        },
      ],
      subtopics: [
        {
          title: 'Traversals (DFS & BFS)',
          materials: [
            {
              kind: 'exercise',
              title: 'Maximum Depth of Binary Tree',
              url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
              source: 'LeetCode',
              meta: 'Easy',
            },
            {
              kind: 'exercise',
              title: 'Invert Binary Tree',
              url: 'https://leetcode.com/problems/invert-binary-tree/',
              source: 'LeetCode',
              meta: 'Easy',
            },
            {
              kind: 'exercise',
              title: 'Binary Tree Level Order Traversal',
              url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
        {
          title: 'Binary Search Trees',
          materials: [
            {
              kind: 'exercise',
              title: 'Validate Binary Search Tree',
              url: 'https://leetcode.com/problems/validate-binary-search-tree/',
              source: 'LeetCode',
              meta: 'Medium',
            },
            {
              kind: 'exercise',
              title: 'Lowest Common Ancestor of a BST',
              url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
      ],
    },
    {
      title: 'Tries',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Trie',
          url: 'https://www.techinterviewhandbook.org/algorithms/trie/',
        },
        {
          kind: 'exercise',
          title: 'Implement Trie (Prefix Tree)',
          url: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Design Add and Search Words Data Structure',
          url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Heap / Priority Queue',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Heap',
          url: 'https://www.techinterviewhandbook.org/algorithms/heap/',
        },
        {
          kind: 'exercise',
          title: 'Kth Largest Element in an Array',
          url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Find Median from Data Stream',
          url: 'https://leetcode.com/problems/find-median-from-data-stream/',
          source: 'LeetCode',
          meta: 'Hard',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Backtracking',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Recursion',
          url: 'https://www.techinterviewhandbook.org/algorithms/recursion/',
        },
        {
          kind: 'exercise',
          title: 'Subsets',
          url: 'https://leetcode.com/problems/subsets/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Permutations',
          url: 'https://leetcode.com/problems/permutations/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Combination Sum',
          url: 'https://leetcode.com/problems/combination-sum/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Graphs',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Graph',
          url: 'https://www.techinterviewhandbook.org/algorithms/graph/',
        },
        {
          kind: 'video',
          title: 'Graph Theory Algorithms Course (freeCodeCamp, William Fiset)',
          url: 'https://www.youtube.com/watch?v=09_LlHjoEiY',
          source: 'YouTube',
        },
      ],
      subtopics: [
        {
          title: 'BFS & DFS',
          materials: [
            {
              kind: 'exercise',
              title: 'Number of Islands',
              url: 'https://leetcode.com/problems/number-of-islands/',
              source: 'LeetCode',
              meta: 'Medium',
            },
            {
              kind: 'exercise',
              title: 'Clone Graph',
              url: 'https://leetcode.com/problems/clone-graph/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
        {
          title: 'Topological Sort',
          materials: [
            {
              kind: 'read',
              title: 'CP-Algorithms: Topological sorting',
              url: 'https://cp-algorithms.com/graph/topological-sort.html',
            },
            {
              kind: 'exercise',
              title: 'Course Schedule',
              url: 'https://leetcode.com/problems/course-schedule/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
        {
          title: 'Shortest Paths (Dijkstra)',
          materials: [
            {
              kind: 'read',
              title: 'CP-Algorithms: Dijkstra',
              url: 'https://cp-algorithms.com/graph/dijkstra.html',
            },
            {
              kind: 'exercise',
              title: 'Network Delay Time',
              url: 'https://leetcode.com/problems/network-delay-time/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
      ],
    },
    {
      title: 'Dynamic Programming',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Dynamic programming',
          url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/',
        },
        {
          kind: 'video',
          title:
            'Dynamic Programming — Learn to Solve Algorithmic Problems (freeCodeCamp)',
          url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
          source: 'YouTube',
        },
      ],
      subtopics: [
        {
          title: '1-D DP',
          materials: [
            {
              kind: 'exercise',
              title: 'Climbing Stairs',
              url: 'https://leetcode.com/problems/climbing-stairs/',
              source: 'LeetCode',
              meta: 'Easy',
            },
            {
              kind: 'exercise',
              title: 'House Robber',
              url: 'https://leetcode.com/problems/house-robber/',
              source: 'LeetCode',
              meta: 'Medium',
            },
            {
              kind: 'exercise',
              title: 'Coin Change',
              url: 'https://leetcode.com/problems/coin-change/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
        {
          title: '2-D DP',
          materials: [
            {
              kind: 'exercise',
              title: 'Unique Paths',
              url: 'https://leetcode.com/problems/unique-paths/',
              source: 'LeetCode',
              meta: 'Medium',
            },
            {
              kind: 'exercise',
              title: 'Longest Common Subsequence',
              url: 'https://leetcode.com/problems/longest-common-subsequence/',
              source: 'LeetCode',
              meta: 'Medium',
            },
          ],
        },
      ],
    },
    {
      title: 'Greedy',
      materials: [
        {
          kind: 'exercise',
          title: 'Maximum Subarray',
          url: 'https://leetcode.com/problems/maximum-subarray/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Jump Game',
          url: 'https://leetcode.com/problems/jump-game/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Intervals',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Interval',
          url: 'https://www.techinterviewhandbook.org/algorithms/interval/',
        },
        {
          kind: 'exercise',
          title: 'Merge Intervals',
          url: 'https://leetcode.com/problems/merge-intervals/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Insert Interval',
          url: 'https://leetcode.com/problems/insert-interval/',
          source: 'LeetCode',
          meta: 'Medium',
        },
        {
          kind: 'exercise',
          title: 'Non-overlapping Intervals',
          url: 'https://leetcode.com/problems/non-overlapping-intervals/',
          source: 'LeetCode',
          meta: 'Medium',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Bit Manipulation',
      materials: [
        {
          kind: 'read',
          title: 'Tech Interview Handbook: Binary',
          url: 'https://www.techinterviewhandbook.org/algorithms/binary/',
        },
        {
          kind: 'exercise',
          title: 'Number of 1 Bits',
          url: 'https://leetcode.com/problems/number-of-1-bits/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Counting Bits',
          url: 'https://leetcode.com/problems/counting-bits/',
          source: 'LeetCode',
          meta: 'Easy',
        },
        {
          kind: 'exercise',
          title: 'Missing Number',
          url: 'https://leetcode.com/problems/missing-number/',
          source: 'LeetCode',
          meta: 'Easy',
        },
      ],
      subtopics: [],
    },
  ],
}
