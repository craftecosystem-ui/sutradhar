# Connecting, and being listed

Two different things. **Connecting** one's own Claude or ChatGPT needs no listing: [CONNECT.md](CONNECT.md) says how, and so do the buttons "Connect Claude" and "Connect ChatGPT" under Settings, Connections. **Being listed** in a directory lets strangers find Sutradhar; it is a decision of the owner, and nothing here depends on it but the one line below on files.

No real Claude and no real ChatGPT has yet been connected. Everything was proved with the protocol's own official client, in its old and its new version.

## What is gained by a listing

- Claude sends and fetches files (`add_file`, a file in the conversation) only for connectors listed in its directory, whose file hosts were approved. Without it: `ask_for_file` (a page of ours where the person gives the file), `add_small_file`, and the link of an export.
- A name with a picture in the directory in place of "custom".

Against it: Sutradhar is for the few people of a few museums. A stranger who finds it can sign in to nothing. A connection by address serves the curators as well.

## What Claude's directory asks, and how it stands

Sent in at claude.ai/directory/manage, "Submit new", "MCP connector", with any paid plan. Its pages: claude.com/docs/connectors/building/submission and /review-criteria.

| Asked | Here |
|---|---|
| Reached by https from outside, streamable HTTP | `/agent` on Sutradhar's own address |
| OAuth 2.0 that Claude's program can use | Yes: a program named by its metadata address, or by registration; PKCE; the issuer in every answer |
| `title` and the right hint on every tool, names of at most 64 letters, reading and writing apart | Yes, and tested |
| Descriptions that say what a tool does and do not steer the model | Yes. Look once more at every new tool |
| No pictures, sound or film made by AI, no transfers of money | No tool does either. An agent can ask for a job; what a museum's own services make is ordered and paid for in Sutradhar by a person. Say so if asked |
| Only the server's own API | Yes |
| Name (100), one line (200), description (2,000) | Below |
| 1 to 5 categories, address of the listing (can never be changed) | The owner chooses. Proposed: `sutradhar` |
| Icon | **Missing**: a square picture chosen by the owner |
| 3 to 5 pictures of the cards, PNG, at least 1,000 wide, without the question; the question beside each | **Missing**: to be taken in a real Claude, with samples only |
| Addresses of the documentation, the privacy policy and support | **Missing**: public pages under the publisher's name. What the policy must say is below |
| Allowed link addresses | Sutradhar's own address. Only what belongs to the publisher may stand there |
| Every tool tried by hand | **Missing**: in Claude, as a custom connector |
| Data: whose API, health data, sponsored content | Our own; none; none |
| Seven confirmations | Only the owner can give them |
| File hosts, after the listing, under "File hosts" | Sutradhar's own address and the exact host of the bucket. A change of the address pauses them |

## What ChatGPT's directory asks, and how it stands

Sent in at platform.openai.com/plugins as a ZIP. Its pages: developers.openai.com/plugins/deploy/submission and /deploy-app-review.

| Asked | Here |
|---|---|
| The ZIP: `plugin.json`, `mcp.json`, `assets/`, `skills/` | `docs/listing/chatgpt/` holds the first two. Words in capitals are to be replaced |
| The publisher's identity proved, and the right to send in ("Apps Management Write") | Only the owner |
| Proof of the address: a word at `/.well-known/openai-apps-challenge` | Built. The portal gives the word: `node scripts/deploy/settings.mjs SUTRADHAR_OPENAI_CHALLENGE=<word>`, deploy again. Without it nothing stands there. To take it away again, remove the setting on the site and in the store it was kept in |
| Tools with hints, forms of question and answer, a strict rule on what a card may load | Yes, and tested. The card loads pictures from the museums' own addresses and nothing else |
| An account for the reviewers, **without a second step, code or link by e-mail** | **Missing**: a person with a password in a museum made for this, with samples only. Never a real museum |
| Five questions that must work, three that must be refused | In `plugin.json`. They speak of a "test museum" with a sample bell; try each before sending |
| A film that shows them | **Missing**: only with a real ChatGPT |
| Support, privacy policy, terms | **Missing**, as above |
| Personal data only where needed, and named in the policy | Tools give names and e-mail addresses of colleagues only where it matters who did something |
| A project without data residency in the EU | Only the owner can see it |

## Words for the listing

**Name:** Sutradhar

**One line:** Read, correct and translate the content of your virtual museums. A person decides what is published.

**Description:** Work on the content of your virtual museums. Find and read works, makers, rooms and settings, see what is not translated, propose corrections, labels and translations, add files, and prepare a publication. What is proposed waits for a person, who takes or refuses it in Sutradhar. Publishing, deleting for good, money and access stay with people. It sees only the museums your own account may see.

**Before connecting:** an account in Sutradhar, given by the owner of a museum. **Reads and writes:** both; what it writes is a proposal or a draft.

**Questions to show:** "Which museums can you see?" · "What is not yet translated into Hindi?" · "Propose a shorter label for this bell." · "Show me the plan of the first room." · "What waits before we publish?"

## What a privacy policy must say

To be looked over and published by the owner; these are the facts, not a legal text.

- **What a connected program gets:** what the person's own role may see: records, drafts, files, settings, colleagues' names or e-mail addresses in histories, and, if the role allows, visitors' comments and makers' stories.
- **What Sutradhar keeps of a connection:** the program's name, what it was allowed, when it began and was last used, and a fingerprint of its key, not the key. What an agent changes stands in the log beside the person it worked for. The conversation is never sent to Sutradhar, and it asks for none.
- **To whom it goes:** the company whose program was connected, by the person's own choice and under that company's terms; the hosts of the server, the database and the files.
- **How long:** until the person disconnects; the log stays as part of the museum's history. Days for visitors' data are set by each museum.
- **Who answers:** an address of the publisher.

## Only the owner can do this

1. Connect a real Claude and a real ChatGPT (two minutes each, [CONNECT.md](CONNECT.md)), and say what went wrong, if anything.
2. Decide whether Sutradhar is to be listed at all.
3. If so: the publisher's name, an icon, public pages for help, privacy and terms, an address for support.
4. A museum with samples and an account with a password for the reviewers.
5. Send in, give the confirmations, and press "Publish" after the approval.
