// Generated from docs/specs/learning-templates.md (AI Development). Keep in sync;
// bump `version` when the content changes (ADR-0001).
import type { RoadmapTemplate } from './schema'

export const aiEngineering: RoadmapTemplate = {
  id: 'ai-engineering',
  version: 1,
  title: 'AI Development',
  description:
    'AI Engineering: building products on top of LLMs, not training models. An ML-fundamentals Template is out of scope for now.',
  topics: [
    {
      title: 'How LLMs Work',
      materials: [
        {
          kind: 'video',
          title: 'Intro to Large Language Models (Andrej Karpathy)',
          url: 'https://www.youtube.com/watch?v=zjkBMFhNj_g',
          source: 'YouTube',
        },
        {
          kind: 'video',
          title: 'Deep Dive into LLMs like ChatGPT (Andrej Karpathy)',
          url: 'https://www.youtube.com/watch?v=7xTGNNLPyMI',
          source: 'YouTube',
        },
        {
          kind: 'video',
          title: 'Transformers, the tech behind LLMs (3Blue1Brown)',
          url: 'https://www.youtube.com/watch?v=wjZofJX0v4M',
          source: 'YouTube',
        },
        {
          kind: 'read',
          title: 'The Illustrated Transformer (Jay Alammar)',
          url: 'https://jalammar.github.io/illustrated-transformer/',
        },
        {
          kind: 'read',
          title: 'Hugging Face LLM Course',
          url: 'https://huggingface.co/learn/llm-course/chapter1/1',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Tokens & Context Windows',
      materials: [
        {
          kind: 'video',
          title: "Let's build the GPT Tokenizer (Andrej Karpathy)",
          url: 'https://www.youtube.com/watch?v=zduSFxRajkE',
          source: 'YouTube',
        },
        {
          kind: 'exercise',
          title: 'OpenAI Tokenizer playground',
          url: 'https://platform.openai.com/tokenizer',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Prompt Engineering',
      materials: [
        {
          kind: 'read',
          title: 'Claude docs: Prompt engineering overview',
          url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview',
        },
        {
          kind: 'read',
          title: 'Prompt Engineering Guide',
          url: 'https://www.promptingguide.ai/',
        },
        {
          kind: 'exercise',
          title: 'Anthropic interactive prompt engineering tutorial',
          url: 'https://github.com/anthropics/prompt-eng-interactive-tutorial',
          source: 'GitHub',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Calling Model APIs',
      materials: [
        {
          kind: 'read',
          title: 'Claude API: Messages',
          url: 'https://platform.claude.com/docs/en/api/messages',
        },
        {
          kind: 'read',
          title: 'Claude docs: Streaming',
          url: 'https://platform.claude.com/docs/en/build-with-claude/streaming',
        },
        {
          kind: 'read',
          title: 'Claude docs: Models overview',
          url: 'https://platform.claude.com/docs/en/models/overview',
        },
        {
          kind: 'exercise',
          title: 'Anthropic courses (API fundamentals and more)',
          url: 'https://github.com/anthropics/courses',
          source: 'GitHub',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Structured Output',
      materials: [
        {
          kind: 'read',
          title: 'Claude docs: Structured outputs',
          url: 'https://platform.claude.com/docs/en/build-with-claude/structured-outputs',
        },
        {
          kind: 'read',
          title: 'OpenAI docs: Structured outputs',
          url: 'https://developers.openai.com/api/docs/guides/structured-outputs',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Tool Use / Function Calling',
      materials: [
        {
          kind: 'read',
          title: 'Claude docs: Tool use overview',
          url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview',
        },
        {
          kind: 'read',
          title: 'OpenAI docs: Function calling',
          url: 'https://developers.openai.com/api/docs/guides/function-calling',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Embeddings & Vector Search',
      materials: [
        {
          kind: 'read',
          title: 'OpenAI docs: Embeddings',
          url: 'https://developers.openai.com/api/docs/guides/embeddings',
        },
        {
          kind: 'read',
          title: 'Pinecone: What is a vector database?',
          url: 'https://www.pinecone.io/learn/vector-database/',
        },
        {
          kind: 'read',
          title: 'Sentence Transformers (SBERT) docs',
          url: 'https://www.sbert.net/',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Retrieval-Augmented Generation (RAG)',
      materials: [
        {
          kind: 'read',
          title: 'Pinecone: Retrieval-augmented generation',
          url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/',
        },
        {
          kind: 'read',
          title: 'Anthropic: Contextual retrieval',
          url: 'https://www.anthropic.com/research/contextual-retrieval',
        },
        {
          kind: 'exercise',
          title: 'Hugging Face cookbook: Advanced RAG',
          url: 'https://huggingface.co/learn/cookbook/en/advanced_rag',
        },
        {
          kind: 'exercise',
          title: 'LangChain: Build a RAG agent',
          url: 'https://docs.langchain.com/oss/python/deepagents/rag',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Agents',
      materials: [
        {
          kind: 'read',
          title: 'Anthropic: Building effective agents',
          url: 'https://www.anthropic.com/research/building-effective-agents',
        },
        {
          kind: 'read',
          title: 'Anthropic: Effective context engineering for AI agents',
          url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
        },
        {
          kind: 'exercise',
          title: 'Hugging Face Agents Course',
          url: 'https://huggingface.co/learn/agents-course/unit0/introduction',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Model Context Protocol (MCP)',
      materials: [
        {
          kind: 'read',
          title: 'MCP: Introduction',
          url: 'https://modelcontextprotocol.io/docs/getting-started/intro',
        },
        {
          kind: 'exercise',
          title: 'MCP: Build a server',
          url: 'https://modelcontextprotocol.io/docs/develop/build-server',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Evals',
      materials: [
        {
          kind: 'read',
          title: 'Hamel Husain: Your AI product needs evals',
          url: 'https://hamel.dev/blog/posts/evals/',
        },
        {
          kind: 'read',
          title: 'Claude docs: Define success and build evaluations',
          url: 'https://platform.claude.com/docs/en/test-and-evaluate/develop-tests',
        },
        {
          kind: 'read',
          title: 'Eugene Yan: Patterns for building LLM-based systems',
          url: 'https://eugeneyan.com/writing/llm-patterns',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Guardrails & Security',
      materials: [
        {
          kind: 'read',
          title: 'OWASP Top 10 for LLM Applications',
          url: 'https://genai.owasp.org/llm-top-10/',
        },
        {
          kind: 'read',
          title: 'Simon Willison: Prompt injection series',
          url: 'https://simonwillison.net/series/prompt-injection/',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Cost, Latency & Caching',
      materials: [
        {
          kind: 'read',
          title: 'Claude docs: Prompt caching',
          url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
        },
        {
          kind: 'read',
          title: 'Chip Huyen: Building LLM applications for production',
          url: 'https://huyenchip.com/2023/04/11/llm-engineering.html',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Going Further',
      materials: [
        {
          kind: 'video',
          title: "Let's build GPT: from scratch, in code (Andrej Karpathy)",
          url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
          source: 'YouTube',
        },
        {
          kind: 'exercise',
          title: 'Claude Cookbooks',
          url: 'https://github.com/anthropics/claude-cookbooks',
          source: 'GitHub',
        },
        {
          kind: 'exercise',
          title: 'OpenAI Cookbook',
          url: 'https://developers.openai.com/cookbook',
        },
        {
          kind: 'read',
          title: 'DeepLearning.AI short courses',
          url: 'https://www.deeplearning.ai/courses',
        },
      ],
      subtopics: [],
    },
  ],
}
