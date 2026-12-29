/**
 * The letters, as text and as a page: those of the door, and the hourly news. Everything is in the letter itself: no pictures from outside, nothing that tells us
 * whether it was read. Nobody reads the mailbox they come from, so each says whom to ask.
 */
import 'server-only'
import { BASE } from '@/shared/base'
import { config } from './config'
import type { Letter } from './mail'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const flat = (s: string) => s.replace(/\s+/g, ' ').trim()
const FONT = "font-family:'Hanken Grotesk','Segoe UI',Roboto,Helvetica,Arial,sans-serif"
interface Press { words: string; to: string }
interface Parts { to: string; subject: string; lines: string[]; press?: Press; after?: string[]; ask?: string | null }
/** An address to be read and copied. A line ends after a “/” or the “#”, never inside a word or a name; only the long secret of a link may break where nothing else fits. */
export const shownAddress = (to: string) => `<a href="${esc(to)}" style="color:#2340b8;text-decoration:underline">${(to.match(/^[a-z]+:\/\/[^/]*\/?|[^/#]+[/#]?|[/#]/gi) ?? []).map((s) => `<span style="${s.length > 40 ? 'display:inline-block;max-width:100%;overflow-wrap:break-word' : 'white-space:nowrap'}">${esc(s)}</span>`).join('<wbr>')}</a>`
const button = (p: Press) => `<p style="margin:24px 0"><a href="${esc(p.to)}" style="display:inline-block;background:#2340b8;color:#ffffff;text-decoration:none;font-size:16px;line-height:22px;font-weight:600;padding:12px 22px;border-radius:8px">${esc(p.words)}</a></p>`
/** The page all letters share: the head, what it says, the foot. `body` and `foot` are written already. */
const page = (subject: string, head: string, body: string, foot: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f5f7;${FONT}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;background:#f4f5f7"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td bgcolor="#28308c" style="padding:20px 24px;background:#28308c;background-image:linear-gradient(100deg,#12163a 0%,#28308c 42%,#6a2360 74%,#9a3626 100%);color:#ffffff;font-size:18px;font-weight:700;${FONT}">Sutradhar</td></tr>
<tr><td style="padding:32px 24px 16px;overflow-wrap:break-word;${FONT}"><h1 style="margin:0 0 16px;font-size:24px;line-height:31px;color:#15171c">${esc(head)}</h1>
${body}</td></tr>
<tr><td style="padding:16px 24px 28px;border-top:1px solid #dadde3;${FONT}">${foot}</td></tr>
</table></td></tr></table></body></html>`
const para = (s: string, style = 'margin:0 0 16px;font-size:16px;line-height:25px;color:#15171c') => `<p style="${style}">${esc(s)}</p>`
const SMALL = 'margin:0;font-size:13px;line-height:20px;color:#565c68'

function letter(p: Parts): Letter {
  const foot = [`Nobody reads the mailbox this comes from, so an answer to it is lost.${p.ask ? ` Please ask ${p.ask} instead.` : ' Please ask an owner of your museum instead.'}`]
  return {
    to: p.to, subject: flat(p.subject).slice(0, 150),
    text: `${[...p.lines, ...(p.press ? [`${p.press.words}:\n${p.press.to}`] : []), ...(p.after ?? []), '--', ...foot].join('\n\n')}\n`,
    html: page(flat(p.subject), flat(p.subject), [
      ...p.lines.map((l) => para(l)),
      ...(p.press ? [button(p.press), `<p style="${SMALL.replace('margin:0', 'margin:0 0 16px')}">If the button does not work, copy this address into your browser:<br>${shownAddress(p.press.to)}</p>`] : []),
      ...(p.after ?? []).map((l) => para(l)),
    ].join('\n'), foot.map((l) => para(l, SMALL)).join('')),
  }
}
const home = () => `${config.address}${BASE}`, REMAINS = 'If you did not expect this, you need do nothing: nothing changes until the button is pressed.'

export const invitation = (to: string, by: string, what: string, link: string | null): Letter => letter({
  to, ask: by, subject: 'You have been given access to Sutradhar',
  lines: [`${by} has given you access to Sutradhar, where the virtual museums are looked after. ${what}`, `Sign in with this address, ${to}: with Google, or with a password of your own.`],
  press: link ? { words: 'Choose a password', to: link } : { words: 'Open Sutradhar', to: home() },
  after: link ? ['The button works once, for seven days. With Google you need no password: open Sutradhar and choose “Continue with Google”.', REMAINS] : [],
})
export const forgotten = (to: string, ask: string | null, link: string): Letter => letter({
  to, ask, subject: 'Choose a new password for Sutradhar', lines: [`Somebody, probably you, has asked for a new password for ${to}.`], press: { words: 'Choose a new password', to: link },
  after: ['The button works once, for half an hour. The same password then also opens the museums.', 'If it was not you, you need do nothing: your password stays as it is.'],
})
export const changed = (to: string, ask: string | null, when: string): Letter => letter({
  to, ask, subject: 'Your password was changed', lines: [`The password of ${to} was changed on ${when}. Everybody who was signed in with this address has been signed out, here and at the museums.`],
  press: { words: 'It was not me', to: `${home()}/forgot` }, after: ['If it was you, all is well.', 'If not, choose a new one at once, and tell an owner.'],
})
const SECOND = {
  on: ['The second step is on', 'From now on, coming in to Sutradhar as {to} also needs a code from an authenticator app. Keep your recovery codes where you find them without your phone.'],
  off: ['The second step is off', 'Coming in to Sutradhar as {to} no longer needs a code from an authenticator app.'],
  recovery: ['A recovery code was used', 'Somebody, probably you, has just come in to Sutradhar as {to} with a recovery code. Each works once.'],
  taken: ['Your second step was taken away', '{by} has taken away the second step of {to}. You come in without a code now, and can turn it on again under “Your account”.'],
} as const
/** `left`: how many recovery codes there are still. */
export const secondStep = (to: string, what: keyof typeof SECOND, left = 0, by: string | null = null): Letter => letter({
  to, ask: by, subject: SECOND[what][0], lines: [SECOND[what][1].replace('{to}', to).replace('{by}', by ?? 'An owner'), ...(what === 'recovery' ? [left ? `There ${left === 1 ? 'is one' : `are ${left}`} left. You can make new ones under “Your account”.` : 'That was the last one. Make new ones under “Your account”.'] : [])],
  press: { words: 'Open your account', to: `${home()}/account` }, after: ['If it was not you, choose a new password at once under “Forgot password?”, and tell an owner.'],
})
export const wanted = (to: string, who: string, why: string): Letter => letter({
  to, subject: `${who} asks for access`, lines: [`${who} has signed in and is not on the list.`, ...(why ? [`They write: “${flat(why)}”`] : ['They did not say why.'])], press: { words: 'Look at the request', to: `${home()}/people` },
  after: ['Google has confirmed the address, or they opened a link sent to it. Who they are is for you to judge.', 'At most one such letter an hour. You choose under “Your account” whether you get them.'],
})
/** The hourly news: a part for each museum with its name, what happened there, and one button. No address is written out in the page; in the text each stands alone on its line. */
export function news(to: string, museums: { id: string; name: string; lines: string[] }[]): Letter {
  const one = museums.length === 1, subject = one ? `${flat(museums[0].name)}: news from Sutradhar` : 'News from your museums', on = !!config.address, choose = 'You choose under “Your account” what you are written to about.'
  const at = (m: { id: string }) => `${home()}/m/${m.id}`, words = (m: { name: string }) => `Open ${flat(m.name)} in Sutradhar`, alone = 'Nobody reads the mailbox this comes from, so an answer to it is lost.'
  return {
    to, subject: subject.slice(0, 150),
    text: `${[...museums.map((m) => `${flat(m.name)}\n${m.lines.map((l) => `- ${flat(l)}`).join('\n')}${on ? `\n\n${words(m)}:\n${at(m)}` : ''}`), '--', `${choose}${on ? `\n${home()}/account` : ''}`, alone].join('\n\n')}\n`,
    html: page(subject, one ? 'News from your museum' : subject, museums.map((m, i) => `<div style="${i ? 'margin-top:8px;padding-top:24px;border-top:1px solid #dadde3' : ''}"><h2 style="margin:0 0 12px;font-size:19px;line-height:26px;color:#15171c">${esc(flat(m.name))}</h2>
<ul style="margin:0;padding:0 0 0 20px">${m.lines.map((l) => `<li style="margin:0 0 10px;font-size:16px;line-height:25px;color:#15171c">${esc(flat(l))}</li>`).join('')}</ul>${on ? button({ words: words(m), to: at(m) }) : ''}</div>`).join('\n'),
      `<p style="${SMALL}">${on ? `${esc('You choose under ')}<a href="${esc(`${home()}/account`)}" style="color:#2340b8">Your account</a> what you are written to about.` : esc(choose)}</p>${para(alone, SMALL.replace('margin:0', 'margin:8px 0 0'))}`),
  }
}
export const admitted = (to: string, by: string, what: string): Letter => letter({ to, ask: by, subject: 'You can come in now', lines: [`${by} has said yes to your request. ${what}`], press: { words: 'Open Sutradhar', to: home() } })
