# Roadmap Templates — content

> **Status: built.** This is the content the three Roadmap Templates are
> seeded from; the code is `src/lib/roadmap-templates/*.ts`, and
> `templates.test.ts` checks its counts against this doc. Behavior is in [`learning.md`](learning.md); sourcing rules are
> in [ADR-0001](../adr/0001-original-roadmap-templates-copied-per-user.md).
> Each outline is our own curation from several public sources (see the
> sources line under each Template). Every Material is a free public link.
>
> Material Kind key: **R** = Read · **V** = Video · **E** = Exercise.
> Templates have no Notes. Indented Topics are Subtopics.
>
> Links were checked on 2026-12-14. Article and video URLs returned HTTP 200,
> and YouTube IDs were checked with oEmbed, with titles matching. All 49
> LeetCode problems were checked the same day through LeetCode's public
> GraphQL `question(titleSlug)` query: each exists, is free (not Premium), and
> has the difficulty listed here. Our "Lowest Common Ancestor of a BST" is a
> shortened form of LeetCode's title.
> When this content changes, bump the Template `version`.

---

## 1. DSA — `dsa` (v1)

_Coding-interview data structures and algorithms, ordered by problem pattern.
Exercises are free LeetCode problems, mostly Easy and Medium._
_Outline drawn from: NeetCode roadmap, Tech Interview Handbook, MIT 6.006,
freeCodeCamp courses, CP-Algorithms._

1. **Big-O & Complexity**
   - R · [Tech Interview Handbook: Algorithms study cheatsheet](https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/)
   - R · [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
   - V · [Big-O Notation — For Coding Interviews (NeetCode)](https://www.youtube.com/watch?v=BgLTDT03QtU)
   - R · [MIT 6.006 Introduction to Algorithms (OCW, full course)](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)
   - R · [NeetCode roadmap (problem list by pattern)](https://neetcode.io/roadmap)
2. **Arrays & Hashing**
   - R · [Tech Interview Handbook: Array](https://www.techinterviewhandbook.org/algorithms/array/)
   - R · [Tech Interview Handbook: Hash table](https://www.techinterviewhandbook.org/algorithms/hash-table/)
   - V · [Data Structures Easy to Advanced (freeCodeCamp)](https://www.youtube.com/watch?v=RBSGKlAvoiM)
   - E · [Two Sum](https://leetcode.com/problems/two-sum/) — Easy
   - E · [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) — Easy
   - E · [Group Anagrams](https://leetcode.com/problems/group-anagrams/) — Medium
   - E · [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) — Medium
   - E · [Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) — Medium
3. **Two Pointers**
   - R · [Tech Interview Handbook: String](https://www.techinterviewhandbook.org/algorithms/string/)
   - E · [Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) — Easy
   - E · [3Sum](https://leetcode.com/problems/3sum/) — Medium
   - E · [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) — Medium
4. **Sliding Window**
   - E · [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) — Easy
   - E · [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) — Medium
   - E · [Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) — Hard
5. **Stack**
   - R · [Tech Interview Handbook: Stack](https://www.techinterviewhandbook.org/algorithms/stack/)
   - E · [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) — Easy
   - E · [Min Stack](https://leetcode.com/problems/min-stack/) — Medium
   - E · [Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) — Medium
6. **Binary Search**
   - R · [Tech Interview Handbook: Sorting and searching](https://www.techinterviewhandbook.org/algorithms/sorting-searching/)
   - E · [Binary Search](https://leetcode.com/problems/binary-search/) — Easy
   - E · [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) — Medium
   - E · [Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) — Medium
7. **Linked List**
   - R · [Tech Interview Handbook: Linked list](https://www.techinterviewhandbook.org/algorithms/linked-list/)
   - E · [Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) — Easy
   - E · [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) — Easy
   - E · [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) — Easy
8. **Trees**
   - R · [Tech Interview Handbook: Tree](https://www.techinterviewhandbook.org/algorithms/tree/)
   1. **Traversals (DFS & BFS)**
      - E · [Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/) — Easy
      - E · [Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/) — Easy
      - E · [Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) — Medium
   2. **Binary Search Trees**
      - E · [Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) — Medium
      - E · [Lowest Common Ancestor of a BST](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) — Medium
9. **Tries**
   - R · [Tech Interview Handbook: Trie](https://www.techinterviewhandbook.org/algorithms/trie/)
   - E · [Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) — Medium
   - E · [Design Add and Search Words Data Structure](https://leetcode.com/problems/design-add-and-search-words-data-structure/) — Medium
10. **Heap / Priority Queue**
    - R · [Tech Interview Handbook: Heap](https://www.techinterviewhandbook.org/algorithms/heap/)
    - E · [Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) — Medium
    - E · [Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) — Hard
11. **Backtracking**
    - R · [Tech Interview Handbook: Recursion](https://www.techinterviewhandbook.org/algorithms/recursion/)
    - E · [Subsets](https://leetcode.com/problems/subsets/) — Medium
    - E · [Permutations](https://leetcode.com/problems/permutations/) — Medium
    - E · [Combination Sum](https://leetcode.com/problems/combination-sum/) — Medium
12. **Graphs**
    - R · [Tech Interview Handbook: Graph](https://www.techinterviewhandbook.org/algorithms/graph/)
    - V · [Graph Theory Algorithms Course (freeCodeCamp, William Fiset)](https://www.youtube.com/watch?v=09_LlHjoEiY)
    1. **BFS & DFS**
       - E · [Number of Islands](https://leetcode.com/problems/number-of-islands/) — Medium
       - E · [Clone Graph](https://leetcode.com/problems/clone-graph/) — Medium
    2. **Topological Sort**
       - R · [CP-Algorithms: Topological sorting](https://cp-algorithms.com/graph/topological-sort.html)
       - E · [Course Schedule](https://leetcode.com/problems/course-schedule/) — Medium
    3. **Shortest Paths (Dijkstra)**
       - R · [CP-Algorithms: Dijkstra](https://cp-algorithms.com/graph/dijkstra.html)
       - E · [Network Delay Time](https://leetcode.com/problems/network-delay-time/) — Medium
13. **Dynamic Programming**
    - R · [Tech Interview Handbook: Dynamic programming](https://www.techinterviewhandbook.org/algorithms/dynamic-programming/)
    - V · [Dynamic Programming — Learn to Solve Algorithmic Problems (freeCodeCamp)](https://www.youtube.com/watch?v=oBt53YbR9Kk)
    1. **1-D DP**
       - E · [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) — Easy
       - E · [House Robber](https://leetcode.com/problems/house-robber/) — Medium
       - E · [Coin Change](https://leetcode.com/problems/coin-change/) — Medium
    2. **2-D DP**
       - E · [Unique Paths](https://leetcode.com/problems/unique-paths/) — Medium
       - E · [Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/) — Medium
14. **Greedy**
    - E · [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) — Medium
    - E · [Jump Game](https://leetcode.com/problems/jump-game/) — Medium
15. **Intervals**
    - R · [Tech Interview Handbook: Interval](https://www.techinterviewhandbook.org/algorithms/interval/)
    - E · [Merge Intervals](https://leetcode.com/problems/merge-intervals/) — Medium
    - E · [Insert Interval](https://leetcode.com/problems/insert-interval/) — Medium
    - E · [Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) — Medium
16. **Bit Manipulation**
    - R · [Tech Interview Handbook: Binary](https://www.techinterviewhandbook.org/algorithms/binary/)
    - E · [Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/) — Easy
    - E · [Counting Bits](https://leetcode.com/problems/counting-bits/) — Easy
    - E · [Missing Number](https://leetcode.com/problems/missing-number/) — Easy

---

## 2. System Design — `system-design` (v1)

_Interview-oriented. Fundamentals first, then Case Studies, where each Case
Study is a design exercise to attempt before reading the worked answer._
_Outline drawn from: System Design Primer, Hello Interview, Google SRE book,
AWS Builders' Library, Kleppmann / Jepsen, Gaurav Sen, Harvard CS75._

1. **Approaching a Design Interview**
   - R · [Hello Interview: Delivery framework](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)
   - R · [The System Design Primer](https://github.com/donnemartin/system-design-primer)
   - V · [System Design Interview — Step By Step Guide](https://www.youtube.com/watch?v=bUHFg8CZFws)
   - V · [20 System Design Concepts Explained in 10 Minutes (NeetCode)](https://www.youtube.com/watch?v=i53Gi_K3o7I)
2. **Scalability**
   - V · [Harvard CS75 Lecture 9: Scalability (David Malan)](https://www.youtube.com/watch?v=-W9F__D3oY4)
   - V · [Horizontal vs. Vertical Scaling (Gaurav Sen)](https://www.youtube.com/watch?v=xpDnVSmNFX0)
   - E · [Primer: Scaling a system on AWS to millions of users](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/scaling_aws/README.md)
3. **Latency, Throughput & Estimation**
   - R · [Latency numbers every programmer should know](https://gist.github.com/jboner/2841832)
   - R · [Hello Interview: Numbers to know](https://www.hellointerview.com/learn/system-design/core-concepts/numbers-to-know)
4. **CAP & Consistency**
   - R · [Hello Interview: CAP theorem](https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem)
   - R · [Kleppmann: Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)
   - R · [Jepsen: Consistency models](https://jepsen.io/consistency)
5. **Load Balancing**
   - R · [AWS: What is load balancing?](https://aws.amazon.com/what-is/load-balancing/)
   - R · [F5: Load balancer glossary](https://www.f5.com/glossary/load-balancer)
6. **Caching**
   - R · [Hello Interview: Caching](https://www.hellointerview.com/learn/system-design/core-concepts/caching)
   - R · [AWS Builders' Library: Caching challenges and strategies](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies)
   - E · [Primer: Design a key-value cache for search results](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/query_cache/README.md)
7. **Databases**
   1. **Indexing**
      - R · [Hello Interview: Database indexing](https://www.hellointerview.com/learn/system-design/core-concepts/db-indexing)
      - R · [Use The Index, Luke!](https://use-the-index-luke.com/)
   2. **Replication**
      - R · [PostgreSQL: High availability, load balancing and replication](https://www.postgresql.org/docs/current/high-availability.html)
   3. **Sharding & Partitioning**
      - R · [Hello Interview: Sharding](https://www.hellointerview.com/learn/system-design/core-concepts/sharding)
8. **Consistent Hashing**
   - R · [Hello Interview: Consistent hashing](https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing)
   - V · [What is consistent hashing? (Gaurav Sen)](https://www.youtube.com/watch?v=zaRkONvyGr8)
   - R · [Amazon Dynamo paper (SOSP 2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
9. **Message Queues & Async Processing**
   - R · [AWS: Message queues](https://aws.amazon.com/message-queue/)
   - R · [AWS Builders' Library: Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
10. **API Design**
    - R · [Hello Interview: API design](https://www.hellointerview.com/learn/system-design/core-concepts/api-design)
    - R · [Google Cloud API design guide](https://docs.cloud.google.com/apis/design)
11. **Rate Limiting**
    - R · [Stripe: Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters)
    - E · [Hello Interview: Design a distributed rate limiter](https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter)
12. **Microservices & Reliability**
    - V · [Mastering Chaos — A Netflix Guide to Microservices](https://www.youtube.com/watch?v=CZ3wIuvmHeM)
    - R · [Google SRE book](https://sre.google/sre-book/table-of-contents/)
13. **Observability**
    - R · [Google SRE: Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
14. **Case Studies**
    1. **URL Shortener** — E · [Hello Interview: Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly) · E · [Primer: Pastebin](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/pastebin/README.md)
    2. **Chat App** — E · [Hello Interview: WhatsApp](https://www.hellointerview.com/learn/system-design/problem-breakdowns/whatsapp)
    3. **News Feed** — E · [Hello Interview: Facebook News Feed](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed) · E · [Primer: Twitter timeline & search](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/twitter/README.md)
    4. **Ride Sharing** — E · [Hello Interview: Uber](https://www.hellointerview.com/learn/system-design/problem-breakdowns/uber)
    5. **Video Streaming** — E · [Hello Interview: YouTube](https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube)
    6. **Web Crawler** — E · [Hello Interview: Web crawler](https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler) · E · [Primer: Web crawler](https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/web_crawler/README.md)

(When seeding, each Case Study's links become separate Exercise Materials under that Subtopic.)

---

## 3. AI Development — `ai-engineering` (v1)

_AI Engineering: building products on top of LLMs, not training models.
An ML-fundamentals Template is out of scope for now._
_Outline drawn from: Anthropic (docs, engineering posts, courses), OpenAI docs
and cookbook, Hugging Face LLM and Agents courses, MCP docs, Karpathy, Chip
Huyen, Hamel Husain, Eugene Yan, OWASP LLM Top 10, Simon Willison._

1. **How LLMs Work**
   - V · [Intro to Large Language Models (Andrej Karpathy)](https://www.youtube.com/watch?v=zjkBMFhNj_g)
   - V · [Deep Dive into LLMs like ChatGPT (Andrej Karpathy)](https://www.youtube.com/watch?v=7xTGNNLPyMI)
   - V · [Transformers, the tech behind LLMs (3Blue1Brown)](https://www.youtube.com/watch?v=wjZofJX0v4M)
   - R · [The Illustrated Transformer (Jay Alammar)](https://jalammar.github.io/illustrated-transformer/)
   - R · [Hugging Face LLM Course](https://huggingface.co/learn/llm-course/chapter1/1)
2. **Tokens & Context Windows**
   - V · [Let's build the GPT Tokenizer (Andrej Karpathy)](https://www.youtube.com/watch?v=zduSFxRajkE)
   - E · [OpenAI Tokenizer playground](https://platform.openai.com/tokenizer)
3. **Prompt Engineering**
   - R · [Claude docs: Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
   - R · [Prompt Engineering Guide](https://www.promptingguide.ai/)
   - E · [Anthropic interactive prompt engineering tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial)
4. **Calling Model APIs**
   - R · [Claude API: Messages](https://platform.claude.com/docs/en/api/messages)
   - R · [Claude docs: Streaming](https://platform.claude.com/docs/en/build-with-claude/streaming)
   - R · [Claude docs: Models overview](https://platform.claude.com/docs/en/models/overview)
   - E · [Anthropic courses (API fundamentals and more)](https://github.com/anthropics/courses)
5. **Structured Output**
   - R · [Claude docs: Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
   - R · [OpenAI docs: Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
6. **Tool Use / Function Calling**
   - R · [Claude docs: Tool use overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
   - R · [OpenAI docs: Function calling](https://developers.openai.com/api/docs/guides/function-calling)
7. **Embeddings & Vector Search**
   - R · [OpenAI docs: Embeddings](https://developers.openai.com/api/docs/guides/embeddings)
   - R · [Pinecone: What is a vector database?](https://www.pinecone.io/learn/vector-database/)
   - R · [Sentence Transformers (SBERT) docs](https://www.sbert.net/)
8. **Retrieval-Augmented Generation (RAG)**
   - R · [Pinecone: Retrieval-augmented generation](https://www.pinecone.io/learn/retrieval-augmented-generation/)
   - R · [Anthropic: Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval)
   - E · [Hugging Face cookbook: Advanced RAG](https://huggingface.co/learn/cookbook/en/advanced_rag)
   - E · [LangChain: Build a RAG agent](https://docs.langchain.com/oss/python/deepagents/rag)
9. **Agents**
   - R · [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents)
   - R · [Anthropic: Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
   - E · [Hugging Face Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction)
10. **Model Context Protocol (MCP)**
    - R · [MCP: Introduction](https://modelcontextprotocol.io/docs/getting-started/intro)
    - E · [MCP: Build a server](https://modelcontextprotocol.io/docs/develop/build-server)
11. **Evals**
    - R · [Hamel Husain: Your AI product needs evals](https://hamel.dev/blog/posts/evals/)
    - R · [Claude docs: Define success and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
    - R · [Eugene Yan: Patterns for building LLM-based systems](https://eugeneyan.com/writing/llm-patterns)
12. **Guardrails & Security**
    - R · [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
    - R · [Simon Willison: Prompt injection series](https://simonwillison.net/series/prompt-injection/)
13. **Cost, Latency & Caching**
    - R · [Claude docs: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
    - R · [Chip Huyen: Building LLM applications for production](https://huyenchip.com/2023/04/11/llm-engineering.html)
14. **Going Further**
    - V · [Let's build GPT: from scratch, in code (Andrej Karpathy)](https://www.youtube.com/watch?v=kCc8FmEb1nY)
    - E · [Claude Cookbooks](https://github.com/anthropics/claude-cookbooks)
    - E · [OpenAI Cookbook](https://developers.openai.com/cookbook)
    - R · [DeepLearning.AI short courses](https://www.deeplearning.ai/courses)
