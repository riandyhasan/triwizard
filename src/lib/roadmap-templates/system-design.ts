// Generated from docs/specs/learning-templates.md (System Design). Keep in sync;
// bump `version` when the content changes (ADR-0001).
import type { RoadmapTemplate } from './schema'

export const systemDesign: RoadmapTemplate = {
  id: 'system-design',
  version: 1,
  title: 'System Design',
  description:
    'Interview-oriented. Fundamentals first, then Case Studies, where each Case Study is a design exercise to attempt before reading the worked answer.',
  topics: [
    {
      title: 'Approaching a Design Interview',
      materials: [
        {
          kind: 'read',
          title: 'Hello Interview: Delivery framework',
          url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        },
        {
          kind: 'read',
          title: 'The System Design Primer',
          url: 'https://github.com/donnemartin/system-design-primer',
          source: 'GitHub',
        },
        {
          kind: 'video',
          title: 'System Design Interview — Step By Step Guide',
          url: 'https://www.youtube.com/watch?v=bUHFg8CZFws',
          source: 'YouTube',
        },
        {
          kind: 'video',
          title: '20 System Design Concepts Explained in 10 Minutes (NeetCode)',
          url: 'https://www.youtube.com/watch?v=i53Gi_K3o7I',
          source: 'YouTube',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Scalability',
      materials: [
        {
          kind: 'video',
          title: 'Harvard CS75 Lecture 9: Scalability (David Malan)',
          url: 'https://www.youtube.com/watch?v=-W9F__D3oY4',
          source: 'YouTube',
        },
        {
          kind: 'video',
          title: 'Horizontal vs. Vertical Scaling (Gaurav Sen)',
          url: 'https://www.youtube.com/watch?v=xpDnVSmNFX0',
          source: 'YouTube',
        },
        {
          kind: 'exercise',
          title: 'Primer: Scaling a system on AWS to millions of users',
          url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/scaling_aws/README.md',
          source: 'GitHub',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Latency, Throughput & Estimation',
      materials: [
        {
          kind: 'read',
          title: 'Latency numbers every programmer should know',
          url: 'https://gist.github.com/jboner/2841832',
        },
        {
          kind: 'read',
          title: 'Hello Interview: Numbers to know',
          url: 'https://www.hellointerview.com/learn/system-design/core-concepts/numbers-to-know',
        },
      ],
      subtopics: [],
    },
    {
      title: 'CAP & Consistency',
      materials: [
        {
          kind: 'read',
          title: 'Hello Interview: CAP theorem',
          url: 'https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem',
        },
        {
          kind: 'read',
          title: 'Kleppmann: Please stop calling databases CP or AP',
          url: 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html',
        },
        {
          kind: 'read',
          title: 'Jepsen: Consistency models',
          url: 'https://jepsen.io/consistency',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Load Balancing',
      materials: [
        {
          kind: 'read',
          title: 'AWS: What is load balancing?',
          url: 'https://aws.amazon.com/what-is/load-balancing/',
        },
        {
          kind: 'read',
          title: 'F5: Load balancer glossary',
          url: 'https://www.f5.com/glossary/load-balancer',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Caching',
      materials: [
        {
          kind: 'read',
          title: 'Hello Interview: Caching',
          url: 'https://www.hellointerview.com/learn/system-design/core-concepts/caching',
        },
        {
          kind: 'read',
          title: "AWS Builders' Library: Caching challenges and strategies",
          url: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
        },
        {
          kind: 'exercise',
          title: 'Primer: Design a key-value cache for search results',
          url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/query_cache/README.md',
          source: 'GitHub',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Databases',
      materials: [],
      subtopics: [
        {
          title: 'Indexing',
          materials: [
            {
              kind: 'read',
              title: 'Hello Interview: Database indexing',
              url: 'https://www.hellointerview.com/learn/system-design/core-concepts/db-indexing',
            },
            {
              kind: 'read',
              title: 'Use The Index, Luke!',
              url: 'https://use-the-index-luke.com/',
            },
          ],
        },
        {
          title: 'Replication',
          materials: [
            {
              kind: 'read',
              title:
                'PostgreSQL: High availability, load balancing and replication',
              url: 'https://www.postgresql.org/docs/current/high-availability.html',
            },
          ],
        },
        {
          title: 'Sharding & Partitioning',
          materials: [
            {
              kind: 'read',
              title: 'Hello Interview: Sharding',
              url: 'https://www.hellointerview.com/learn/system-design/core-concepts/sharding',
            },
          ],
        },
      ],
    },
    {
      title: 'Consistent Hashing',
      materials: [
        {
          kind: 'read',
          title: 'Hello Interview: Consistent hashing',
          url: 'https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing',
        },
        {
          kind: 'video',
          title: 'What is consistent hashing? (Gaurav Sen)',
          url: 'https://www.youtube.com/watch?v=zaRkONvyGr8',
          source: 'YouTube',
        },
        {
          kind: 'read',
          title: 'Amazon Dynamo paper (SOSP 2007)',
          url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Message Queues & Async Processing',
      materials: [
        {
          kind: 'read',
          title: 'AWS: Message queues',
          url: 'https://aws.amazon.com/message-queue/',
        },
        {
          kind: 'read',
          title:
            "AWS Builders' Library: Timeouts, retries and backoff with jitter",
          url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
        },
      ],
      subtopics: [],
    },
    {
      title: 'API Design',
      materials: [
        {
          kind: 'read',
          title: 'Hello Interview: API design',
          url: 'https://www.hellointerview.com/learn/system-design/core-concepts/api-design',
        },
        {
          kind: 'read',
          title: 'Google Cloud API design guide',
          url: 'https://docs.cloud.google.com/apis/design',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Rate Limiting',
      materials: [
        {
          kind: 'read',
          title: 'Stripe: Scaling your API with rate limiters',
          url: 'https://stripe.com/blog/rate-limiters',
        },
        {
          kind: 'exercise',
          title: 'Hello Interview: Design a distributed rate limiter',
          url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Microservices & Reliability',
      materials: [
        {
          kind: 'video',
          title: 'Mastering Chaos — A Netflix Guide to Microservices',
          url: 'https://www.youtube.com/watch?v=CZ3wIuvmHeM',
          source: 'YouTube',
        },
        {
          kind: 'read',
          title: 'Google SRE book',
          url: 'https://sre.google/sre-book/table-of-contents/',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Observability',
      materials: [
        {
          kind: 'read',
          title: 'Google SRE: Monitoring distributed systems',
          url: 'https://sre.google/sre-book/monitoring-distributed-systems/',
        },
      ],
      subtopics: [],
    },
    {
      title: 'Case Studies',
      materials: [],
      subtopics: [
        {
          title: 'URL Shortener',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: Bitly',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly',
            },
            {
              kind: 'exercise',
              title: 'Primer: Pastebin',
              url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/pastebin/README.md',
              source: 'GitHub',
            },
          ],
        },
        {
          title: 'Chat App',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: WhatsApp',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/whatsapp',
            },
          ],
        },
        {
          title: 'News Feed',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: Facebook News Feed',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed',
            },
            {
              kind: 'exercise',
              title: 'Primer: Twitter timeline & search',
              url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/twitter/README.md',
              source: 'GitHub',
            },
          ],
        },
        {
          title: 'Ride Sharing',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: Uber',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/uber',
            },
          ],
        },
        {
          title: 'Video Streaming',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: YouTube',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube',
            },
          ],
        },
        {
          title: 'Web Crawler',
          materials: [
            {
              kind: 'exercise',
              title: 'Hello Interview: Web crawler',
              url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler',
            },
            {
              kind: 'exercise',
              title: 'Primer: Web crawler',
              url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/web_crawler/README.md',
              source: 'GitHub',
            },
          ],
        },
      ],
    },
  ],
}
