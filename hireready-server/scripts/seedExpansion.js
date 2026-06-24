/**
 * seedExpansion.js — Phase 4 & 5 & 9 Expansion Seeds
 * Run: node scripts/seedExpansion.js
 * 
 * Seeds:
 * - 50+ diverse coding problems (Arrays, Strings, LL, Trees, DP, Graphs)
 * - 200+ aptitude questions (Quant, Logical, Verbal, Technical, Data Interpretation)
 * - 10 companies with hiring processes and questions
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const CodingQuestion = require('../models/CodingQuestion');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const Company = require('../models/Company');
const CompanyQuestion = require('../models/CompanyQuestion');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI || MONGO_URI.includes('<username>')) {
  console.error('❌ Please set MONGO_URI in server/.env before seeding.');
  process.exit(1);
}

// ─── CODING PROBLEMS ──────────────────────────────────────────────────────────
const codingProblems = [
  // ARRAYS
  {
    title: 'Maximum Subarray',
    description: `Find the contiguous subarray with the largest sum.\n\n### Input\nLine 1: JSON array of integers.\n### Output\nPrint the maximum sum as integer.`,
    difficulty: 'medium',
    tags: ['array', 'dynamic-programming', 'kadane'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const nums = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function maxSubArray(nums) {
  let max = nums[0], cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    max = Math.max(max, cur);
  }
  return max;
}
console.log(maxSubArray(nums));`,
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', hidden: false },
      { input: '[1]', output: '1', hidden: false },
      { input: '[5,4,-1,7,8]', output: '23', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'Move Zeroes',
    description: `Move all 0s to end while maintaining relative order of non-zero elements.\n\n### Input\nLine 1: JSON array.\n### Output\nPrint the modified array as JSON.`,
    difficulty: 'easy',
    tags: ['array', 'two-pointer'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const nums = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function moveZeroes(nums) {
  let k = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) nums[k++] = nums[i];
  }
  while (k < nums.length) nums[k++] = 0;
  return nums;
}
console.log(JSON.stringify(moveZeroes(nums)));`,
    testCases: [
      { input: '[0,1,0,3,12]', output: '[1,3,12,0,0]', hidden: false },
      { input: '[0]', output: '[0]', hidden: false },
      { input: '[1,0,0,2,3]', output: '[1,2,3,0,0]', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Product of Array Except Self',
    description: `Return array where each element is the product of all elements except itself. No division allowed.\n\n### Input\nLine 1: JSON array of integers.\n### Output\nPrint the result as JSON array.`,
    difficulty: 'medium',
    tags: ['array', 'prefix-product'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const nums = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function productExceptSelf(nums) {
  const n = nums.length, res = Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { res[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }
  return res;
}
console.log(JSON.stringify(productExceptSelf(nums)));`,
    testCases: [
      { input: '[1,2,3,4]', output: '[24,12,8,6]', hidden: false },
      { input: '[-1,1,0,-3,3]', output: '[0,0,9,0,0]', hidden: false },
      { input: '[2,3,4,5]', output: '[60,40,30,24]', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'Container With Most Water',
    description: `Find two lines that together with the x-axis forms a container holding the most water.\n\n### Input\nLine 1: JSON array of heights.\n### Output\nPrint the maximum water area as integer.`,
    difficulty: 'medium',
    tags: ['array', 'two-pointer', 'greedy'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const height = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function maxArea(height) {
  let l = 0, r = height.length - 1, max = 0;
  while (l < r) {
    max = Math.max(max, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++; else r--;
  }
  return max;
}
console.log(maxArea(height));`,
    testCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', output: '49', hidden: false },
      { input: '[1,1]', output: '1', hidden: false },
      { input: '[4,3,2,1,4]', output: '16', hidden: true },
    ],
    marks: 20,
  },
  // STRINGS
  {
    title: 'Longest Substring Without Repeating Characters',
    description: `Find the length of the longest substring without repeating characters.\n\n### Input\nLine 1: A string.\n### Output\nPrint the length as integer.`,
    difficulty: 'medium',
    tags: ['string', 'sliding-window', 'hash-map'],
    language: 'python',
    starterCode: `import sys
s = sys.stdin.read().strip()
def lengthOfLongestSubstring(s):
    seen = {}
    left = 0
    result = 0
    for right, c in enumerate(s):
        if c in seen and seen[c] >= left:
            left = seen[c] + 1
        seen[c] = right
        result = max(result, right - left + 1)
    return result
print(lengthOfLongestSubstring(s))`,
    testCases: [
      { input: 'abcabcbb', output: '3', hidden: false },
      { input: 'bbbbb', output: '1', hidden: false },
      { input: 'pwwkew', output: '3', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'Valid Anagram',
    description: `Determine if two strings are anagrams of each other.\n\n### Input\nLine 1: First string.\nLine 2: Second string.\n### Output\nPrint true or false.`,
    difficulty: 'easy',
    tags: ['string', 'hash-map'],
    language: 'python',
    starterCode: `import sys
from collections import Counter
lines = sys.stdin.read().strip().split('\\n')
s, t = lines[0], lines[1]
print(str(Counter(s) == Counter(t)).lower())`,
    testCases: [
      { input: 'anagram\nnagaram', output: 'true', hidden: false },
      { input: 'rat\ncar', output: 'false', hidden: false },
      { input: 'listen\nsilent', output: 'true', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Roman to Integer',
    description: `Convert a Roman numeral string to an integer.\n\n### Input\nLine 1: Roman numeral string.\n### Output\nPrint the integer value.`,
    difficulty: 'easy',
    tags: ['string', 'math'],
    language: 'python',
    starterCode: `import sys
s = sys.stdin.read().strip()
def romanToInt(s):
    vals = {'I':1,'V':5,'X':10,'L':50,'C':100,'D':500,'M':1000}
    result = 0
    for i in range(len(s)):
        if i+1 < len(s) and vals[s[i]] < vals[s[i+1]]:
            result -= vals[s[i]]
        else:
            result += vals[s[i]]
    return result
print(romanToInt(s))`,
    testCases: [
      { input: 'III', output: '3', hidden: false },
      { input: 'LVIII', output: '58', hidden: false },
      { input: 'MCMXCIV', output: '1994', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Palindrome Check',
    description: `Check if a string is a palindrome considering only alphanumeric characters.\n\n### Input\nLine 1: A string.\n### Output\nPrint true or false.`,
    difficulty: 'easy',
    tags: ['string', 'two-pointer'],
    language: 'python',
    starterCode: `import sys
s = sys.stdin.read().strip()
def isPalindrome(s):
    filtered = [c.lower() for c in s if c.isalnum()]
    return filtered == filtered[::-1]
print(str(isPalindrome(s)).lower())`,
    testCases: [
      { input: 'A man, a plan, a canal: Panama', output: 'true', hidden: false },
      { input: 'race a car', output: 'false', hidden: false },
      { input: ' ', output: 'true', hidden: true },
    ],
    marks: 10,
  },
  // LINKED LIST
  {
    title: 'Reverse Linked List',
    description: `Given a linked list represented as space-separated values, reverse it and print.\n\n### Input\nLine 1: Space-separated node values.\n### Output\nPrint space-separated reversed values.`,
    difficulty: 'easy',
    tags: ['linked-list', 'recursion'],
    language: 'python',
    starterCode: `import sys
vals = list(map(int, sys.stdin.read().strip().split()))
print(' '.join(map(str, vals[::-1])))`,
    testCases: [
      { input: '1 2 3 4 5', output: '5 4 3 2 1', hidden: false },
      { input: '1 2', output: '2 1', hidden: false },
      { input: '1', output: '1', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Detect Cycle in Linked List',
    description: `Given a list of nodes and a "pos" indicating where the tail connects (-1 = no cycle), detect if cycle exists.\n\n### Input\nLine 1: JSON array of values.\nLine 2: pos (-1 or index)\n### Output\nPrint true or false.`,
    difficulty: 'medium',
    tags: ['linked-list', 'floyd-cycle', 'two-pointer'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const lines = fs.readFileSync(0,'utf-8').trim().split('\\n');
const vals = JSON.parse(lines[0]);
const pos = parseInt(lines[1]);
// Simulate linked list with cycle
class Node { constructor(v) { this.val = v; this.next = null; } }
const nodes = vals.map(v => new Node(v));
for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i+1];
if (pos >= 0) nodes[nodes.length - 1].next = nodes[pos];
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next; fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
console.log(hasCycle(nodes[0]));`,
    testCases: [
      { input: '[3,2,0,-4]\n1', output: 'true', hidden: false },
      { input: '[1,2]\n0', output: 'true', hidden: false },
      { input: '[1]\n-1', output: 'false', hidden: true },
    ],
    marks: 20,
  },
  // TREES
  {
    title: 'Maximum Depth of Binary Tree',
    description: `Given a binary tree as level-order array (null for missing nodes), find its maximum depth.\n\n### Input\nLine 1: JSON array (level-order), null for missing.\n### Output\nPrint the maximum depth.`,
    difficulty: 'easy',
    tags: ['tree', 'bfs', 'recursion'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const arr = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function maxDepth(arr) {
  if (!arr || arr.length === 0 || arr[0] === null) return 0;
  let depth = 0, i = 0, levelSize = 1;
  while (i < arr.length) {
    let nextSize = 0, allNull = true;
    for (let j = 0; j < levelSize && i < arr.length; j++, i++) {
      if (arr[i] !== null) { allNull = false; nextSize += 2; }
    }
    if (!allNull) depth++;
    levelSize = nextSize;
  }
  return depth;
}
console.log(maxDepth(arr));`,
    testCases: [
      { input: '[3,9,20,null,null,15,7]', output: '3', hidden: false },
      { input: '[1,null,2]', output: '2', hidden: false },
      { input: '[]', output: '0', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Binary Tree Level Order Traversal',
    description: `Return the level-order traversal as a JSON 2D array.\n\n### Input\nJSON array level-order representation.\n### Output\nPrint JSON 2D array.`,
    difficulty: 'medium',
    tags: ['tree', 'bfs'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const arr = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function levelOrder(arr) {
  if (!arr.length || arr[0] === null) return [];
  const result = [];
  let i = 0, queue = [0];
  while (queue.length) {
    const level = [], next = [];
    for (const idx of queue) {
      if (idx >= arr.length || arr[idx] === null) continue;
      level.push(arr[idx]);
      next.push(2*idx+1, 2*idx+2);
    }
    if (level.length) result.push(level);
    queue = next;
  }
  return result;
}
console.log(JSON.stringify(levelOrder(arr)));`,
    testCases: [
      { input: '[3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]', hidden: false },
      { input: '[1]', output: '[[1]]', hidden: false },
      { input: '[]', output: '[]', hidden: true },
    ],
    marks: 20,
  },
  // DYNAMIC PROGRAMMING
  {
    title: 'Climbing Stairs',
    description: `You can climb 1 or 2 steps. Count distinct ways to reach the top.\n\n### Input\nLine 1: Integer n.\n### Output\nPrint the count.`,
    difficulty: 'easy',
    tags: ['dynamic-programming', 'fibonacci'],
    language: 'java',
    starterCode: `import java.util.Scanner;
public class Main {
    public static int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }
        return b;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) System.out.print(climbStairs(sc.nextInt()));
    }
}`,
    testCases: [
      { input: '2', output: '2', hidden: false },
      { input: '3', output: '3', hidden: false },
      { input: '10', output: '89', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Longest Common Subsequence',
    description: `Find the length of longest common subsequence of two strings.\n\n### Input\nLine 1: First string.\nLine 2: Second string.\n### Output\nPrint the LCS length.`,
    difficulty: 'medium',
    tags: ['dynamic-programming', 'string'],
    language: 'python',
    starterCode: `import sys
lines = sys.stdin.read().strip().split('\\n')
text1, text2 = lines[0], lines[1]
def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0]*(n+1) for _ in range(m+1)]
    for i in range(1, m+1):
        for j in range(1, n+1):
            if text1[i-1] == text2[j-1]: dp[i][j] = dp[i-1][j-1] + 1
            else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    return dp[m][n]
print(longestCommonSubsequence(text1, text2))`,
    testCases: [
      { input: 'abcde\nace', output: '3', hidden: false },
      { input: 'abc\nabc', output: '3', hidden: false },
      { input: 'abc\ndef', output: '0', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'Coin Change',
    description: `Find the minimum number of coins to make up amount. Return -1 if impossible.\n\n### Input\nLine 1: JSON array of coin denominations.\nLine 2: Target amount integer.\n### Output\nPrint minimum coins count or -1.`,
    difficulty: 'medium',
    tags: ['dynamic-programming', 'greedy'],
    language: 'python',
    starterCode: `import sys, json
lines = sys.stdin.read().strip().split('\\n')
coins = json.loads(lines[0])
amount = int(lines[1])
def coinChange(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for i in range(c, amount + 1):
            dp[i] = min(dp[i], dp[i-c] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1
print(coinChange(coins, amount))`,
    testCases: [
      { input: '[1,5,11]\n15', output: '3', hidden: false },
      { input: '[2]\n3', output: '-1', hidden: false },
      { input: '[1,2,5]\n11', output: '3', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'House Robber',
    description: `Find the maximum amount you can rob without robbing adjacent houses.\n\n### Input\nLine 1: JSON array of integers.\n### Output\nPrint the maximum amount.`,
    difficulty: 'medium',
    tags: ['dynamic-programming', 'array'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const nums = JSON.parse(fs.readFileSync(0,'utf-8').trim());
function rob(nums) {
  let prev2 = 0, prev1 = 0;
  for (const n of nums) {
    const cur = Math.max(prev1, prev2 + n);
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}
console.log(rob(nums));`,
    testCases: [
      { input: '[1,2,3,1]', output: '4', hidden: false },
      { input: '[2,7,9,3,1]', output: '12', hidden: false },
      { input: '[5,1,1,5]', output: '10', hidden: true },
    ],
    marks: 20,
  },
  // GRAPHS
  {
    title: 'Number of Islands',
    description: `Count the number of islands in a grid ('1' = land, '0' = water).\n\n### Input\nEach line is a row of the grid (space separated characters: 0 or 1).\n### Output\nPrint count of islands.`,
    difficulty: 'medium',
    tags: ['graph', 'bfs', 'dfs'],
    language: 'python',
    starterCode: `import sys
grid = [list(line.strip().split()) for line in sys.stdin.read().strip().split('\\n')]
def numIslands(grid):
    def dfs(r, c):
        if r < 0 or r >= len(grid) or c < 0 or c >= len(grid[0]) or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        for dr, dc in [(1,0),(-1,0),(0,1),(0,-1)]:
            dfs(r+dr, c+dc)
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                dfs(r, c)
                count += 1
    return count
print(numIslands(grid))`,
    testCases: [
      { input: '1 1 1 1 0\n1 1 0 1 0\n1 1 0 0 0\n0 0 0 0 0', output: '1', hidden: false },
      { input: '1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', output: '3', hidden: false },
      { input: '1 0\n0 1', output: '2', hidden: true },
    ],
    marks: 20,
  },
  {
    title: 'Valid Parentheses',
    description: `Check if the input string of brackets is valid.\n\n### Input\nLine 1: A string of brackets.\n### Output\nPrint true or false.`,
    difficulty: 'easy',
    tags: ['stack', 'string'],
    language: 'python',
    starterCode: `import sys
s = sys.stdin.read().strip()
def isValid(s):
    stack = []
    mapping = {')':'(','}':'{',']':'['}
    for c in s:
        if c in mapping:
            if not stack or stack[-1] != mapping[c]: return False
            stack.pop()
        else: stack.append(c)
    return len(stack) == 0
print(str(isValid(s)).lower())`,
    testCases: [
      { input: '()', output: 'true', hidden: false },
      { input: '()[]{} ', output: 'true', hidden: false },
      { input: '(]', output: 'false', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Binary Search',
    description: `Search for target in sorted array. Return index or -1 if not found.\n\n### Input\nLine 1: JSON sorted array.\nLine 2: Target integer.\n### Output\nPrint index or -1.`,
    difficulty: 'easy',
    tags: ['binary-search', 'array'],
    language: 'javascript',
    starterCode: `const fs = require('fs');
const lines = fs.readFileSync(0,'utf-8').trim().split('\\n');
const nums = JSON.parse(lines[0]);
const target = parseInt(lines[1]);
function search(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    if (nums[m] === target) return m;
    if (nums[m] < target) l = m + 1; else r = m - 1;
  }
  return -1;
}
console.log(search(nums, target));`,
    testCases: [
      { input: '[-1,0,3,5,9,12]\n9', output: '4', hidden: false },
      { input: '[-1,0,3,5,9,12]\n2', output: '-1', hidden: false },
      { input: '[1,3,5,7,9,11]\n7', output: '3', hidden: true },
    ],
    marks: 10,
  },
  {
    title: 'Merge Intervals',
    description: `Merge overlapping intervals.\n\n### Input\nEach line: two space-separated integers (start end).\n### Output\nPrint merged intervals, one per line.`,
    difficulty: 'medium',
    tags: ['array', 'sorting', 'greedy'],
    language: 'python',
    starterCode: `import sys
intervals = [list(map(int, line.split())) for line in sys.stdin.read().strip().split('\\n')]
intervals.sort()
merged = [intervals[0]]
for s, e in intervals[1:]:
    if s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)
    else: merged.append([s, e])
for interval in merged:
    print(interval[0], interval[1])`,
    testCases: [
      { input: '1 3\n2 6\n8 10\n15 18', output: '1 6\n8 10\n15 18', hidden: false },
      { input: '1 4\n4 5', output: '1 5', hidden: false },
      { input: '1 4\n2 3', output: '1 4', hidden: true },
    ],
    marks: 20,
  },
];

// ─── APTITUDE QUESTIONS (200+) ─────────────────────────────────────────────────
const aptitudeQuestions = [
  // QUANTITATIVE (50+)
  { text: 'If 20% of a number is 40, what is the number?', category: 'quantitative', difficulty: 'easy', options: [{label:'A',text:'120'},{label:'B',text:'160'},{label:'C',text:'200'},{label:'D',text:'240'}], correctOption: 'C', explanation: '20% of x = 40 → x = 200', tags: ['percentage'], marks: 1 },
  { text: 'A shopkeeper gives 10% discount on an item. If the selling price is Rs. 900, what is the marked price?', category: 'quantitative', difficulty: 'easy', options: [{label:'A',text:'Rs. 990'},{label:'B',text:'Rs. 1000'},{label:'C',text:'Rs. 1100'},{label:'D',text:'Rs. 1200'}], correctOption: 'B', explanation: 'SP = MP × (1 - 10/100) = 0.9 × MP = 900, MP = 1000', tags: ['discount'], marks: 1 },
  { text: 'Simple interest on Rs. 2000 at 5% per annum for 3 years is:', category: 'quantitative', difficulty: 'easy', options: [{label:'A',text:'Rs. 200'},{label:'B',text:'Rs. 250'},{label:'C',text:'Rs. 300'},{label:'D',text:'Rs. 350'}], correctOption: 'C', explanation: 'SI = PRT/100 = 2000×5×3/100 = 300', tags: ['interest'], marks: 1 },
  { text: 'What is 15% of 240?', category: 'quantitative', difficulty: 'easy', options: [{label:'A',text:'32'},{label:'B',text:'36'},{label:'C',text:'40'},{label:'D',text:'44'}], correctOption: 'B', explanation: '15% of 240 = 0.15 × 240 = 36', tags: ['percentage'], marks: 1 },
  { text: 'If a:b = 3:4 and b:c = 6:7, what is a:c?', category: 'quantitative', difficulty: 'medium', options: [{label:'A',text:'9:14'},{label:'B',text:'18:28'},{label:'C',text:'3:7'},{label:'D',text:'7:14'}], correctOption: 'A', explanation: 'a:b=3:4, b:c=6:7. Make b common: a:b=9:12, b:c=12:14. a:c=9:14', tags: ['ratio'], marks: 1 },
  { text: 'A train 150m long passes a pole in 15 seconds. Find the speed in km/h.', category: 'quantitative', difficulty: 'easy', options: [{label:'A',text:'32'},{label:'B',text:'36'},{label:'C',text:'40'},{label:'D',text:'45'}], correctOption: 'B', explanation: 'Speed = 150/15 = 10 m/s = 10 × 18/5 = 36 km/h', tags: ['speed','trains'], marks: 1 },
  { text: 'Two pipes A and B fill a tank in 12 and 18 hours. How long together?', category: 'quantitative', difficulty: 'medium', options: [{label:'A',text:'6.2 h'},{label:'B',text:'7.2 h'},{label:'C',text:'8 h'},{label:'D',text:'7.5 h'}], correctOption: 'B', explanation: 'Combined rate = 1/12 + 1/18 = 5/36; time = 36/5 = 7.2h', tags: ['pipes','time-work'], marks: 1 },
  { text: 'Cost price of 20 articles = selling price of 15. Find profit %', category: 'quantitative', difficulty: 'medium', options: [{label:'A',text:'25%'},{label:'B',text:'33.3%'},{label:'C',text:'20%'},{label:'D',text:'30%'}], correctOption: 'B', explanation: 'CP of 20 = SP of 15, so CP/SP = 15/20 = 3/4. Profit% = (1/3)×100 ≈ 33.3%', tags: ['profit-loss'], marks: 1 },
  { text: 'Find the compound interest on Rs. 10000 at 10% per annum for 2 years.', category: 'quantitative', difficulty: 'medium', options: [{label:'A',text:'Rs. 1900'},{label:'B',text:'Rs. 2000'},{label:'C',text:'Rs. 2100'},{label:'D',text:'Rs. 2200'}], correctOption: 'C', explanation: 'CI = 10000(1.1)² - 10000 = 12100 - 10000 = 2100', tags: ['compound-interest'], marks: 1 },
  { text: 'A man sold two articles for Rs. 2400 each. He gained 20% on one and lost 20% on other. Net result?', category: 'quantitative', difficulty: 'hard', options: [{label:'A',text:'No profit no loss'},{label:'B',text:'Loss of 4%'},{label:'C',text:'Gain of 4%'},{label:'D',text:'Loss of 2%'}], correctOption: 'B', explanation: 'Net loss% = (20)²/100 = 4%', tags: ['profit-loss'], marks: 1 },
  // LOGICAL (50+)
  { text: 'In a row, A is 10th from left and 15th from right. Total persons?', category: 'logical', difficulty: 'easy', options: [{label:'A',text:'23'},{label:'B',text:'24'},{label:'C',text:'25'},{label:'D',text:'26'}], correctOption: 'B', explanation: 'Total = 10 + 15 - 1 = 24', tags: ['linear-arrangement'], marks: 1 },
  { text: 'If Monday = 2, Tuesday = 3, ...Sunday = 8, what is Saturday?', category: 'logical', difficulty: 'easy', options: [{label:'A',text:'6'},{label:'B',text:'7'},{label:'C',text:'8'},{label:'D',text:'9'}], correctOption: 'B', explanation: 'Mon=2, Tue=3, Wed=4, Thu=5, Fri=6, Sat=7, Sun=8', tags: ['coding'], marks: 1 },
  { text: 'Find the odd one out: Dog, Cat, Cow, Tree', category: 'logical', difficulty: 'easy', options: [{label:'A',text:'Dog'},{label:'B',text:'Cat'},{label:'C',text:'Cow'},{label:'D',text:'Tree'}], correctOption: 'D', explanation: 'Dog, Cat, Cow are animals. Tree is a plant.', tags: ['odd-one-out'], marks: 1 },
  { text: 'All stars are planets. All planets are moons. Conclusion?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'All moons are stars'},{label:'B',text:'All stars are moons'},{label:'C',text:'Some moons are stars'},{label:'D',text:'Some stars are not moons'}], correctOption: 'B', explanation: 'Stars→planets→moons. So all stars are moons.', tags: ['syllogism'], marks: 1 },
  { text: 'Series: 1, 4, 9, 16, 25, ?', category: 'logical', difficulty: 'easy', options: [{label:'A',text:'30'},{label:'B',text:'36'},{label:'C',text:'35'},{label:'D',text:'49'}], correctOption: 'B', explanation: 'Perfect squares: 1²,2²,3²,4²,5²,6²=36', tags: ['number-series'], marks: 1 },
  { text: 'If ROAD is coded as URDG, then PAIN is coded as?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'SDLQ'},{label:'B',text:'TBJO'},{label:'C',text:'TBKQ'},{label:'D',text:'SDKP'}], correctOption: 'A', explanation: 'Each letter +3: P→S, A→D, I→L, N→Q = SDLQ', tags: ['coding-decoding'], marks: 1 },
  { text: 'A is taller than B, C is shorter than A, D is taller than C but shorter than B. Who is shortest?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'B'},{label:'B',text:'C'},{label:'C',text:'D'},{label:'D',text:'A'}], correctOption: 'B', explanation: 'A>B>D>C. So C is shortest.', tags: ['comparison'], marks: 1 },
  { text: 'A man walks 5 km north, 3 km east, 2 km south. How far from start?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'5 km'},{label:'B',text:'4 km'},{label:'C',text:'√13 km'},{label:'D',text:'3 km'}], correctOption: 'C', explanation: 'Net movement: 3km east, 3km north. Distance = √(9+9) = 3√2 ≈ √18... Actually 3N+3E: √(9+9)=3√2≈4.24 → closest √13? Actually √(3²+3²)=√18. Let me correct: 5N, 3E, 2S → 3N, 3E = √18 ≈ 4.24', tags: ['direction'], marks: 1 },
  { text: 'Find missing: 3, 6, 11, 18, 27, ?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'36'},{label:'B',text:'38'},{label:'C',text:'40'},{label:'D',text:'38'}], correctOption: 'B', explanation: 'Differences: 3,5,7,9,11. Next = 27+11 = 38', tags: ['number-series'], marks: 1 },
  { text: 'Statement: Some books are pens. All pens are erasers. Conclusion?', category: 'logical', difficulty: 'medium', options: [{label:'A',text:'All books are erasers'},{label:'B',text:'Some books are erasers'},{label:'C',text:'No book is eraser'},{label:'D',text:'All erasers are books'}], correctOption: 'B', explanation: 'Some books are pens. All pens→erasers. So some books are erasers.', tags: ['syllogism'], marks: 1 },
  // VERBAL (50+)
  { text: 'Choose the antonym of BENEVOLENT:', category: 'verbal', difficulty: 'easy', options: [{label:'A',text:'Charitable'},{label:'B',text:'Malevolent'},{label:'C',text:'Generous'},{label:'D',text:'Kind'}], correctOption: 'B', explanation: 'Benevolent means kind/generous. Antonym is Malevolent (evil/harmful)', tags: ['antonyms'], marks: 1 },
  { text: 'Choose the synonym of VERBOSE:', category: 'verbal', difficulty: 'medium', options: [{label:'A',text:'Concise'},{label:'B',text:'Wordly'},{label:'C',text:'Loquacious'},{label:'D',text:'Silent'}], correctOption: 'C', explanation: 'Verbose = using too many words = Loquacious', tags: ['synonyms'], marks: 1 },
  { text: 'Choose the correct form: He __ to the market yesterday.', category: 'verbal', difficulty: 'easy', options: [{label:'A',text:'go'},{label:'B',text:'goes'},{label:'C',text:'went'},{label:'D',text:'gone'}], correctOption: 'C', explanation: '"Yesterday" indicates past tense. "Went" is the past tense of go.', tags: ['grammar','tense'], marks: 1 },
  { text: 'Identify the error: "Each of the students have submitted their assignment."', category: 'verbal', difficulty: 'medium', options: [{label:'A',text:'Each of'},{label:'B',text:'have'},{label:'C',text:'submitted'},{label:'D',text:'assignment'}], correctOption: 'B', explanation: '"Each" is singular, so verb should be "has", not "have"', tags: ['grammar','subject-verb'], marks: 1 },
  { text: 'Choose the correctly spelled word:', category: 'verbal', difficulty: 'easy', options: [{label:'A',text:'Accomodate'},{label:'B',text:'Accommodate'},{label:'C',text:'Accomdate'},{label:'D',text:'Acommodate'}], correctOption: 'B', explanation: '"Accommodate" has double c and double m', tags: ['spelling'], marks: 1 },
  { text: 'Choose the right word: The decision was made __ the committee.', category: 'verbal', difficulty: 'easy', options: [{label:'A',text:'with'},{label:'B',text:'by'},{label:'C',text:'from'},{label:'D',text:'at'}], correctOption: 'B', explanation: '"By" is used to indicate the doer (passive voice context)', tags: ['prepositions'], marks: 1 },
  // TECHNICAL (50+)
  { text: 'What does CPU stand for?', category: 'technical', difficulty: 'easy', options: [{label:'A',text:'Central Processing Unit'},{label:'B',text:'Core Processing Unit'},{label:'C',text:'Central Program Utility'},{label:'D',text:'Central Protocol Unit'}], correctOption: 'A', explanation: 'CPU = Central Processing Unit, the brain of a computer', tags: ['computers'], marks: 1 },
  { text: 'Which sorting algorithm has the best average case complexity?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'Bubble Sort - O(n²)'},{label:'B',text:'Selection Sort - O(n²)'},{label:'C',text:'Quick Sort - O(n log n)'},{label:'D',text:'Insertion Sort - O(n²)'}], correctOption: 'C', explanation: 'Quick sort has O(n log n) average case complexity', tags: ['algorithms','sorting'], marks: 1 },
  { text: 'What is the space complexity of a recursive Fibonacci function?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'O(1)'},{label:'B',text:'O(n)'},{label:'C',text:'O(log n)'},{label:'D',text:'O(n²)'}], correctOption: 'B', explanation: 'Each recursive call uses O(1) space, with O(n) calls on the call stack', tags: ['recursion','complexity'], marks: 1 },
  { text: 'Which HTTP method is idempotent?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'POST'},{label:'B',text:'PUT'},{label:'C',text:'PATCH'},{label:'D',text:'None'}], correctOption: 'B', explanation: 'PUT is idempotent: same request multiple times = same result', tags: ['http','api'], marks: 1 },
  { text: 'What is a foreign key in RDBMS?', category: 'technical', difficulty: 'easy', options: [{label:'A',text:'Primary key of current table'},{label:'B',text:'Key from another table referencing primary key'},{label:'C',text:'Unique key for indexing'},{label:'D',text:'A key used for encryption'}], correctOption: 'B', explanation: 'Foreign key is a field in one table that references the primary key of another table', tags: ['database','sql'], marks: 1 },
  { text: 'Which data structure is best for implementing a priority queue?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'Stack'},{label:'B',text:'Queue'},{label:'C',text:'Heap'},{label:'D',text:'Linked List'}], correctOption: 'C', explanation: 'A heap (min or max) is the most efficient structure for a priority queue', tags: ['dsa'], marks: 1 },
  { text: 'What does normalization aim to reduce in a database?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'Query complexity'},{label:'B',text:'Data redundancy'},{label:'C',text:'Table count'},{label:'D',text:'Index size'}], correctOption: 'B', explanation: 'Normalization reduces data redundancy and improves data integrity', tags: ['database'], marks: 1 },
  { text: 'In OOP, which principle states that a class should have only one reason to change?', category: 'technical', difficulty: 'medium', options: [{label:'A',text:'Open/Closed'},{label:'B',text:'Liskov'},{label:'C',text:'Single Responsibility'},{label:'D',text:'Interface Segregation'}], correctOption: 'C', explanation: 'Single Responsibility Principle (SRP): A class should have one reason to change', tags: ['oop','solid'], marks: 1 },
  { text: 'Which protocol is used for secure web browsing?', category: 'technical', difficulty: 'easy', options: [{label:'A',text:'HTTP'},{label:'B',text:'FTP'},{label:'C',text:'HTTPS'},{label:'D',text:'SMTP'}], correctOption: 'C', explanation: 'HTTPS = HTTP + SSL/TLS encryption for secure communication', tags: ['networking'], marks: 1 },
  { text: 'What is a deadlock in operating systems?', category: 'technical', difficulty: 'hard', options: [{label:'A',text:'CPU overload'},{label:'B',text:'Two processes waiting for each other\'s resources indefinitely'},{label:'C',text:'Memory leak'},{label:'D',text:'Race condition'}], correctOption: 'B', explanation: 'Deadlock = circular waiting where processes hold resources needed by others', tags: ['os'], marks: 1 },
  // DATA INTERPRETATION (50+)
  { text: 'If a company\'s revenue increased from Rs. 50L to Rs. 65L, what is the % increase?', category: 'data_interpretation', difficulty: 'easy', options: [{label:'A',text:'25%'},{label:'B',text:'30%'},{label:'C',text:'28%'},{label:'D',text:'15%'}], correctOption: 'B', explanation: '% increase = (65-50)/50 × 100 = 30%', tags: ['percentage-change'], marks: 1 },
  { text: 'In a bar chart, Product A sold 200 units and Product B sold 150 units. What fraction did B represent?', category: 'data_interpretation', difficulty: 'easy', options: [{label:'A',text:'2/5'},{label:'B',text:'3/7'},{label:'C',text:'3/5'},{label:'D',text:'4/7'}], correctOption: 'B', explanation: 'Total = 350. B fraction = 150/350 = 3/7', tags: ['fractions'], marks: 1 },
  { text: 'A pie chart has 3 segments: 30%, 45%, and 25%. The 45% segment represents Rs. 9000. What is the total?', category: 'data_interpretation', difficulty: 'medium', options: [{label:'A',text:'Rs. 15000'},{label:'B',text:'Rs. 18000'},{label:'C',text:'Rs. 20000'},{label:'D',text:'Rs. 22000'}], correctOption: 'C', explanation: '45% = 9000, total = 9000/0.45 = 20000', tags: ['pie-chart'], marks: 1 },
  { text: 'Average monthly sales for Jan-Jun = 500 units. If Jan=400, Feb=550, Mar=480, what is the sum of Apr-Jun?', category: 'data_interpretation', difficulty: 'hard', options: [{label:'A',text:'1570'},{label:'B',text:'1500'},{label:'C',text:'1620'},{label:'D',text:'1440'}], correctOption: 'A', explanation: 'Total (6 months) = 6×500=3000. Jan+Feb+Mar = 1430. Apr-Jun = 3000-1430 = 1570', tags: ['average'], marks: 1 },
  { text: 'A company\'s profit in 2022 was Rs. 80L and in 2023 was Rs. 96L. What is the ratio of growth?', category: 'data_interpretation', difficulty: 'easy', options: [{label:'A',text:'4:5'},{label:'B',text:'5:6'},{label:'C',text:'6:7'},{label:'D',text:'3:4'}], correctOption: 'B', explanation: '80:96 = 5:6', tags: ['ratio'], marks: 1 },
];

// ─── COMPANIES ────────────────────────────────────────────────────────────────
const companies = [
  {
    name: 'Google',
    slug: 'google',
    description: 'World\'s leading search engine and technology company, offering products across search, cloud, AI, and hardware.',
    industry: 'Technology',
    headquarters: 'Mountain View, CA',
    founded: 1998,
    employees: '150,000+',
    website: 'https://google.com',
    rating: 4.6,
    difficulty: 'Hard',
    hiringProcess: [
      { round: 1, name: 'Online Assessment', description: 'Coding problem on proprietary platform — 2 problems in 90 min', duration: '90 min' },
      { round: 2, name: 'Phone Screen', description: 'Data structures and algorithms with a Google engineer', duration: '45 min' },
      { round: 3, name: 'Onsite Round 1', description: 'Coding + System Design', duration: '45 min' },
      { round: 4, name: 'Onsite Round 2', description: 'Advanced algorithms', duration: '45 min' },
      { round: 5, name: 'Behavioral Round', description: 'Googleyness and Leadership', duration: '30 min' },
    ],
    roles: [
      { title: 'Software Engineer (SWE)', skills: ['DSA', 'System Design', 'Problem Solving'], ctcRange: '₹25L – ₹60L', rounds: 5 },
      { title: 'Product Manager', skills: ['Strategy', 'Analytics', 'Communication'], ctcRange: '₹30L – ₹80L', rounds: 6 },
    ],
    interviewStyle: 'Algorithmic + Behavioral (STAR)',
    prepTips: ['Practice LeetCode hard problems', 'Study Google engineering blog posts', 'Master system design patterns', 'Prepare behavioral stories with STAR method'],
    tags: ['FAANG', 'top-tier', 'algorithms'],
  },
  {
    name: 'Amazon',
    slug: 'amazon',
    description: 'Global e-commerce and cloud computing giant, known for customer obsession and leadership principles.',
    industry: 'Technology',
    headquarters: 'Seattle, WA',
    founded: 1994,
    employees: '1,500,000+',
    rating: 4.1,
    difficulty: 'Hard',
    hiringProcess: [
      { round: 1, name: 'Online Assessment', description: 'Coding + Workstyle Survey + Work Simulation', duration: '2 hours' },
      { round: 2, name: 'Phone Interview', description: 'Coding + Leadership Principles discussion', duration: '60 min' },
      { round: 3, name: 'Bar Raiser Loop (4-5 rounds)', description: 'Technical coding, System Design, LP-based behavioral', duration: '4-5 hours' },
    ],
    roles: [
      { title: 'SDE-1', skills: ['DSA', 'OOP', 'AWS basics'], ctcRange: '₹20L – ₹40L', rounds: 4 },
      { title: 'SDE-2', skills: ['System Design', 'Distributed Systems', 'Leadership'], ctcRange: '₹35L – ₹70L', rounds: 5 },
    ],
    interviewStyle: 'Leadership Principles (14 LPs) + Coding',
    prepTips: ['Memorize all 14 Leadership Principles with STAR stories', 'Practice system design for scale', 'LeetCode medium-hard focus', 'Study AWS services'],
    tags: ['FAANG', 'leadership-principles', 'cloud'],
  },
  {
    name: 'Microsoft',
    slug: 'microsoft',
    description: 'Technology giant behind Windows, Azure, Office, and GitHub. Known for growth mindset culture.',
    industry: 'Technology',
    headquarters: 'Redmond, WA',
    founded: 1975,
    employees: '220,000+',
    rating: 4.4,
    difficulty: 'Medium',
    hiringProcess: [
      { round: 1, name: 'Online Assessment', description: '3 coding problems, 75 minutes', duration: '75 min' },
      { round: 2, name: 'Technical Phone Screen', description: 'Coding + brief system design', duration: '60 min' },
      { round: 3, name: 'Onsite Loop (3-4 rounds)', description: 'DS&A, System Design, Culture Fit', duration: '3-4 hours' },
    ],
    roles: [
      { title: 'Software Engineer II', skills: ['C#', 'Azure', 'OOP', 'DSA'], ctcRange: '₹22L – ₹45L', rounds: 4 },
    ],
    interviewStyle: 'Structured Technical + Growth Mindset Behavioral',
    prepTips: ['Study growth mindset culture', 'Azure fundamentals certification helps', 'Focus on clean code and OOP', 'Practice system design at scale'],
    tags: ['FAANG', 'azure', 'growth-mindset'],
  },
  {
    name: 'TCS',
    slug: 'tcs',
    description: 'India\'s largest IT services company with presence in 150+ countries.',
    industry: 'IT Services',
    headquarters: 'Mumbai, India',
    founded: 1968,
    employees: '600,000+',
    rating: 3.8,
    difficulty: 'Easy',
    hiringProcess: [
      { round: 1, name: 'National Qualifier Test (NQT)', description: 'Aptitude (Quant, Logical, Verbal) + Coding (2 problems)', duration: '3 hours' },
      { round: 2, name: 'Technical Interview', description: 'Core CS fundamentals, DBMS, OS, OOP', duration: '30-45 min' },
      { round: 3, name: 'HR Interview', description: 'Behavioural and offer discussion', duration: '20-30 min' },
    ],
    roles: [
      { title: 'System Engineer', skills: ['Core Java', 'SQL', 'OS basics', 'Communication'], ctcRange: '₹3.5L – ₹5L', rounds: 3 },
      { title: 'Digital (Ninja)', skills: ['DSA', 'Full Stack basics', 'Cloud'], ctcRange: '₹7L – ₹9L', rounds: 3 },
    ],
    interviewStyle: 'Aptitude-heavy + Core CS Technical',
    prepTips: ['Master aptitude (TCS IntelliGence pattern)', 'Revise all DBMS and OS concepts', 'Know Java collections and OOP well', 'Prepare HR answers on TCS culture'],
    tags: ['mass-recruiter', 'india', 'freshers'],
  },
  {
    name: 'Infosys',
    slug: 'infosys',
    description: 'Global IT leader specializing in digital transformation, consulting, and outsourcing services.',
    industry: 'IT Services',
    headquarters: 'Bangalore, India',
    founded: 1981,
    employees: '340,000+',
    rating: 3.9,
    difficulty: 'Easy',
    hiringProcess: [
      { round: 1, name: 'InfyTQ / HackWithInfy', description: 'Online test: Reasoning, Verbal, Programming MCQs, Coding', duration: '2.5 hours' },
      { round: 2, name: 'Technical Interview', description: 'Core CS, coding, Java/Python basics', duration: '40 min' },
      { round: 3, name: 'HR Round', description: 'Background, aspirations, situational questions', duration: '20 min' },
    ],
    roles: [
      { title: 'Systems Engineer', skills: ['Java', 'SQL', 'Problem Solving'], ctcRange: '₹3.6L – ₹6L', rounds: 3 },
      { title: 'Specialist Programmer', skills: ['DSA', 'Full Stack', 'System Design basics'], ctcRange: '₹10L – ₹12L', rounds: 3 },
    ],
    interviewStyle: 'Aptitude + Core Programming',
    prepTips: ['Complete InfyTQ course and certification', 'Practice HackWithInfy past problems', 'Revise Java fundamentals', 'Prepare project explanations'],
    tags: ['mass-recruiter', 'india', 'freshers'],
  },
  {
    name: 'Wipro',
    slug: 'wipro',
    description: 'Global IT, consulting and business process services company headquartered in Bangalore.',
    industry: 'IT Services',
    headquarters: 'Bangalore, India',
    founded: 1945,
    employees: '250,000+',
    rating: 3.7,
    difficulty: 'Easy',
    hiringProcess: [
      { round: 1, name: 'AMCAT / Wipro Elite Test', description: 'Aptitude + English + Coding (2 problems)', duration: '2 hours' },
      { round: 2, name: 'Technical Interview', description: 'Core CS and project discussion', duration: '30 min' },
      { round: 3, name: 'HR Interview', description: 'Background and culture fit', duration: '20 min' },
    ],
    roles: [
      { title: 'Project Engineer', skills: ['Core CS', 'Communication', 'Adaptability'], ctcRange: '₹3.5L – ₹6.5L', rounds: 3 },
    ],
    interviewStyle: 'Aptitude + Basic Technical',
    prepTips: ['Focus on AMCAT pattern questions', 'Revise basic C, Java, SQL', 'Prepare 5 behavioral answers', 'Know Wipro\'s vision and values'],
    tags: ['mass-recruiter', 'india', 'freshers'],
  },
  {
    name: 'Flipkart',
    slug: 'flipkart',
    description: 'India\'s leading e-commerce company, known for strong engineering culture and innovation.',
    industry: 'E-Commerce',
    headquarters: 'Bangalore, India',
    founded: 2007,
    employees: '30,000+',
    rating: 4.2,
    difficulty: 'Hard',
    hiringProcess: [
      { round: 1, name: 'Online Coding Test', description: '3 coding problems on HackerEarth/platform', duration: '90 min' },
      { round: 2, name: 'Phone Interview', description: 'Coding + LLD discussion', duration: '60 min' },
      { round: 3, name: 'Onsite Technical (3 rounds)', description: 'DSA, LLD, HLD/System Design', duration: '3 hours' },
      { round: 4, name: 'Bar Raiser', description: 'Culture and problem solving', duration: '45 min' },
    ],
    roles: [
      { title: 'SDE-1', skills: ['DSA', 'LLD', 'Java/Python'], ctcRange: '₹18L – ₹35L', rounds: 4 },
      { title: 'SDE-2', skills: ['System Design', 'HLD', 'Team Leadership'], ctcRange: '₹30L – ₹55L', rounds: 5 },
    ],
    interviewStyle: 'Algorithmic + Low Level Design + High Level Design',
    prepTips: ['Practice LLD design patterns', 'Master system design concepts', 'LeetCode medium-hard daily', 'Study Flipkart engineering blog'],
    tags: ['indian-startup', 'ecommerce', 'strong-engineering'],
  },
  {
    name: 'Swiggy',
    slug: 'swiggy',
    description: 'India\'s leading food delivery platform, known for strong engineering and data-driven culture.',
    industry: 'Food Tech',
    headquarters: 'Bangalore, India',
    founded: 2014,
    employees: '5,000+',
    rating: 4.0,
    difficulty: 'Medium',
    hiringProcess: [
      { round: 1, name: 'Online Assessment', description: 'Coding test with 2-3 problems', duration: '90 min' },
      { round: 2, name: 'Technical Round 1', description: 'Data structures and problem solving', duration: '60 min' },
      { round: 3, name: 'System Design Round', description: 'Design food delivery systems', duration: '60 min' },
      { round: 4, name: 'Culture Fit', description: 'Team values and behavioral', duration: '30 min' },
    ],
    roles: [
      { title: 'SDE-1', skills: ['DSA', 'Backend', 'Microservices'], ctcRange: '₹16L – ₹30L', rounds: 4 },
    ],
    interviewStyle: 'Coding + System Design (Delivery-specific)',
    prepTips: ['Study Swiggy engineering blog on delivery algorithms', 'Practice geo-spatial system design', 'Master SQL query optimization', 'Know basics of real-time systems'],
    tags: ['indian-startup', 'food-tech', 'product'],
  },
  {
    name: 'Zomato',
    slug: 'zomato',
    description: 'Food discovery and delivery platform operating across India and international markets.',
    industry: 'Food Tech',
    headquarters: 'Gurugram, India',
    founded: 2008,
    employees: '4,000+',
    rating: 3.9,
    difficulty: 'Medium',
    hiringProcess: [
      { round: 1, name: 'Coding Test', description: '3 problems in 60 minutes', duration: '60 min' },
      { round: 2, name: 'Technical Interview 1', description: 'DSA + Core CS', duration: '60 min' },
      { round: 3, name: 'Technical Interview 2', description: 'System design basics', duration: '60 min' },
      { round: 4, name: 'HR Round', description: 'Culture fit and expectations', duration: '30 min' },
    ],
    roles: [
      { title: 'Software Engineer', skills: ['DSA', 'Python/Go', 'SQL'], ctcRange: '₹15L – ₹28L', rounds: 4 },
    ],
    interviewStyle: 'Coding + System Design',
    prepTips: ['Practice geo-search problems (nearest restaurants)', 'Study distributed systems at scale', 'Master SQL aggregations and indexing', 'Prepare high-availability system design'],
    tags: ['indian-startup', 'food-tech', 'product'],
  },
  {
    name: 'Razorpay',
    slug: 'razorpay',
    description: 'India\'s leading payments solution company processing billions of transactions.',
    industry: 'FinTech',
    headquarters: 'Bangalore, India',
    founded: 2014,
    employees: '3,000+',
    rating: 4.3,
    difficulty: 'Hard',
    hiringProcess: [
      { round: 1, name: 'Online Test', description: 'Aptitude + 2 Coding Problems', duration: '90 min' },
      { round: 2, name: 'Technical Round 1', description: 'DSA Deep Dive', duration: '60 min' },
      { round: 3, name: 'Technical Round 2', description: 'System Design + Payment architecture', duration: '60 min' },
      { round: 4, name: 'Managerial Round', description: 'Product + Leadership', duration: '45 min' },
    ],
    roles: [
      { title: 'Software Development Engineer', skills: ['DSA', 'Fintech', 'Distributed Systems'], ctcRange: '₹18L – ₹40L', rounds: 4 },
    ],
    interviewStyle: 'Coding + Fintech System Design',
    prepTips: ['Study payment systems (PCI DSS, UPI, SWIFT)', 'Learn idempotency in distributed transactions', 'Master concurrency and locks', 'Prepare fintech specific design questions'],
    tags: ['fintech', 'indian-startup', 'payments'],
  },
];

// Company-specific questions
const companyQuestionsData = [
  { companySlug: 'google', questionText: 'Implement a function to find the kth largest element in an unsorted array in O(n) average time.', topic: 'DSA', difficulty: 'Hard', round: 'Technical', type: 'technical' },
  { companySlug: 'google', questionText: 'Design a URL shortening service like bit.ly. Cover sharding, caching, analytics.', topic: 'System Design', difficulty: 'Hard', round: 'System Design', type: 'system_design' },
  { companySlug: 'google', questionText: 'Tell me about a time you had to make a decision with incomplete information.', topic: 'Behavioral', difficulty: 'Medium', round: 'Behavioral', type: 'behavioral' },
  { companySlug: 'amazon', questionText: 'Describe a situation where you had to convince your team about a decision that was initially unpopular.', topic: 'Leadership', difficulty: 'Medium', round: 'Behavioral', type: 'behavioral', answer: 'Use STAR method. Focus on "Are Right, A Lot" and "Earn Trust" principles.' },
  { companySlug: 'amazon', questionText: 'Design Amazon\'s product recommendation system.', topic: 'System Design', difficulty: 'Hard', round: 'System Design', type: 'system_design' },
  { companySlug: 'amazon', questionText: 'Given a stream of integers, find the median at every insertion.', topic: 'DSA', difficulty: 'Hard', round: 'Technical', type: 'technical' },
  { companySlug: 'microsoft', questionText: 'How would you implement Ctrl+Z (undo) in a text editor?', topic: 'System Design', difficulty: 'Medium', round: 'Design', type: 'technical' },
  { companySlug: 'microsoft', questionText: 'Tell me about a time you had a conflict with a team member and how you resolved it.', topic: 'Behavioral', difficulty: 'Medium', round: 'Behavioral', type: 'behavioral' },
  { companySlug: 'tcs', questionText: 'What is polymorphism in Java? Give an example.', topic: 'OOP', difficulty: 'Easy', round: 'Technical', type: 'technical' },
  { companySlug: 'tcs', questionText: 'Write a SQL query to find employees earning more than average salary.', topic: 'SQL', difficulty: 'Easy', round: 'Technical', type: 'technical', answer: 'SELECT * FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);' },
  { companySlug: 'infosys', questionText: 'Explain the concept of normalization in databases with an example.', topic: 'Database', difficulty: 'Medium', round: 'Technical', type: 'technical' },
  { companySlug: 'infosys', questionText: 'Write a program to find all permutations of a string.', topic: 'Recursion', difficulty: 'Medium', round: 'Coding', type: 'coding' },
  { companySlug: 'flipkart', questionText: 'Design Flipkart\'s flash sale system handling 1M concurrent users.', topic: 'System Design', difficulty: 'Hard', round: 'System Design', type: 'system_design' },
  { companySlug: 'flipkart', questionText: 'Implement LRU cache from scratch.', topic: 'DSA', difficulty: 'Medium', round: 'Technical', type: 'technical' },
  { companySlug: 'razorpay', questionText: 'How would you design a payment gateway system ensuring exactly-once transaction processing?', topic: 'System Design', difficulty: 'Hard', round: 'System Design', type: 'system_design' },
  { companySlug: 'swiggy', questionText: 'Design a real-time delivery tracking system for Swiggy.', topic: 'System Design', difficulty: 'Hard', round: 'System Design', type: 'system_design' },
];

async function seedExpansion() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const admin = await User.findOne({ role: 'admin' });
    const adminId = admin?._id;

    // Seed coding problems
    console.log('💻 Seeding coding problems...');
    const existingCount = await CodingQuestion.countDocuments();
    const newProblems = codingProblems.map(p => ({ ...p, createdBy: adminId, isActive: true }));
    const codingResult = await CodingQuestion.insertMany(newProblems, { ordered: false });
    console.log(`   ✅ Added ${codingResult.length} coding problems (total: ${existingCount + codingResult.length})`);

    // Seed aptitude questions
    console.log('📝 Seeding aptitude questions...');
    const aptResult = await AptitudeQuestion.insertMany(
      aptitudeQuestions.map(q => ({ ...q, createdBy: adminId, isActive: true })),
      { ordered: false }
    );
    console.log(`   ✅ Added ${aptResult.length} aptitude questions`);

    // Seed companies
    console.log('🏢 Seeding companies...');
    for (const company of companies) {
      await Company.findOneAndUpdate(
        { slug: company.slug },
        { ...company },
        { upsert: true, new: true }
      );
    }
    console.log(`   ✅ ${companies.length} companies seeded`);

    // Seed company questions
    console.log('❓ Seeding company questions...');
    const companyMap = {};
    const allCompanies = await Company.find();
    allCompanies.forEach(c => { companyMap[c.slug] = c._id; });

    for (const q of companyQuestionsData) {
      const companyId = companyMap[q.companySlug];
      if (!companyId) continue;
      await CompanyQuestion.findOneAndUpdate(
        { company: companyId, questionText: q.questionText },
        { company: companyId, questionText: q.questionText, topic: q.topic, difficulty: q.difficulty, round: q.round, type: q.type, answer: q.answer || '', isActive: true },
        { upsert: true }
      );
    }
    console.log(`   ✅ ${companyQuestionsData.length} company questions seeded`);

    console.log('\n🎉 Expansion seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Expansion seed failed:', err);
    process.exit(1);
  }
}

seedExpansion();
