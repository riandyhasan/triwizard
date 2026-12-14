---
status: accepted
---

# Roadmap Templates are our own and are copied into each User's account

The DSA, System Design and AI Development Roadmap Templates are our own
curation. They are put together from several public sources rather than
mirroring any one roadmap. Each Topic outline combines how those sources
break the subject down:

- **DSA:** NeetCode and Tech Interview Handbook.
- **System Design:** the System Design Primer and Hello Interview.
- **AI Development:** the Anthropic and OpenAI docs, Hugging Face courses,
  Karpathy, and practitioners such as Chip Huyen, Hamel Husain and Eugene Yan.

Each Topic then gets the best free Materials we could find across those
sources. Every preseeded Material is a link to a free public page, and we write
the titles and descriptions ourselves. roadmap.sh inspired the
Roadmap → Topic → Material shape, but none of its content is copied. Its
license allows personal use only (checked 2026-12-14), so mirroring it was
never an option.

Starting a Template gives the User their own full, editable copy. We did not
use one shared, read-only Roadmap with each user's progress stored on top,
because every piece of Triwizard data belongs to exactly one User, and users
should be able to rename, reorder, delete and add without limits. The cost:
when a Template is updated, copies that already exist are not changed. Each
copy records the Template id and version it came from, so a later "what's new"
diff stays possible.
