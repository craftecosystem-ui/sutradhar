# Connecting Claude or ChatGPT

You can work on your museums from your own Claude or ChatGPT: ask what is missing, have labels shortened, texts translated, a publication prepared. It takes about two minutes and nothing is installed.

> Tested with the protocol's official client. No real Claude or ChatGPT has been connected yet, so their pages may name a button differently. If a step is not as written here, tell an owner.

You need to be on the list of at least one museum, and an account with Claude or ChatGPT that allows connectors of one's own.

## The address

In Sutradhar: Settings, Connections, then "Connect Claude" or "Connect ChatGPT". The window shows the address to copy, and the steps below. The address is `https://sutradhar-museums.vercel.app/agent`. The address of a museum's own site does not work for this.

![The window with the address and the steps for Claude; on a computer of one's own the address begins with localhost](pictures/connect-steps.webp)

## Claude

1. Press "Open Claude". It opens Claude's form for a new connector, filled in. Or, in Claude: Customize, Connectors, add a custom connector, and paste the address.
2. See that the address is the one above, and confirm.
3. Press "Connect" beside Sutradhar, and sign in as you do in Sutradhar.
4. Choose what it may do, and press "Connect".
5. Begin a new conversation and ask: "Which museums can you see in Sutradhar?"

The work counts against your own Claude plan. In a team, an owner of the team adds the connector first.

## ChatGPT

1. Open `chatgpt.com/plugins`, press the plus, and choose "Add custom MCP server".
2. Name it Sutradhar and paste the address.
3. Choose OAuth for signing in, read the warning, and press "Create as a plugin".
4. Sign in as you do in Sutradhar, choose what it may do, and press "Connect".
5. Install it, begin a new conversation, type `@`, choose Sutradhar, and ask: "Which museums can you see?"

Whether you can add one, and whether it may also change things, depends on your plan and your team's settings.

## What you allow

![The question whether an agent may be connected, with the three levels](pictures/connect-allow.webp)

| Level | It can |
|---|---|
| Only read | see what you see, and change nothing |
| Read and propose changes | also propose; each proposal waits until a person takes it |
| Read, and write into your draft without asking | also change drafts. You see it before you publish; visitors see nothing until then |

- It never gets more than your own role allows, and only the museums you may see.
- "Keep it to less" narrows it further: some museums, kinds of records or languages.
- **Always left to a person:** publishing, deleting for good, money, and who has access. The server refuses these to every agent.
- Anybody can give a program any name. Press "Connect" only if you have just asked for it yourself.

To change the level, disconnect and connect again.

## Things to ask

- "Which works have no Hindi title? Propose them."
- "Shorten the labels of the first room to forty words."
- "Show me the plan of the first room."
- "What waits before we publish? Check it and list what is wrong."
- "Read the points of today's walk and propose a cure for each."

What it proposes stands under Agents and on the record itself, with "Take" and "Refuse".

## What leaves Sutradhar

What the program reads goes to the company you connected, under your own terms with it: records, drafts, settings, names of colleagues in histories and, if your role allows, comments and stories whose maker agreed to it. Sutradhar never gets your conversation. What an agent changes stands in the log, beside the person it worked for.

## Ending it

- Settings, Connections, "Disconnect" beside its name. It can do nothing from then on; what it proposed stays.
- "Stop all" holds every agent of a museum at once. Reading still works, writing does not.
- Whoever is taken off the list loses their connections with it.

## A helper that works by itself

An owner can make a helper: a program with a key of its own that works while nobody is there. It is kept to one museum, may only read and propose, and works in its maker's name. Settings, Connections, "Make a helper".

## If it does not work

| What happens | What helps |
|---|---|
| The program does not find the address | It has to end in `/agent`, on Sutradhar's own address |
| "Not on the list" at the sign-in | Another account was used, or an owner has to add yours |
| The question to connect has ended | It lasts ten minutes. Begin again in Claude or ChatGPT |
| It can read but not propose | Your role is Viewer, "Only read" was chosen, or your plan does not let connectors write |
| It says that it is stopped | Somebody pressed "Stop all". An owner lets agents go on |

## For who builds a program

MCP over streamable HTTP at `/agent`, OAuth 2.1 with PKCE; the program is named by its metadata address or by registration. `/agent/server-card` says what there is before anybody connects. 66 tools and 4 skills (curating, labels, translating, checking). The details: [PLAN.md](PLAN.md#api-all-under-sutradharapi-json-errors--error-message-field-). What the directories of Claude and ChatGPT ask: [LISTING.md](LISTING.md).
