/**
 * The letters of the door, as text and as a page. Everything is in the letter itself: no pictures from outside, nothing that tells us
 * whether it was read. Nobody reads the mailbox they come from, so each says whom to ask.
 */
import 'server-only'
import { BASE } from '@/shared/base'
import { config } from './config'
import type { Letter } from './mail'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const flat = (s: string) => s.replace(/\s+/g, ' ').trim()
const FONT = "font-family:'Hanken Grotesk','Segoe UI',Roboto,Helvetica,Arial,sans-serif"
interface Parts { to: string; subject: string; lines: string[]; press?: { words: string; to: string }; after?: string[]; ask?: string | null }

function letter(p: Parts): Letter {
  const foot = [`Nobody reads the mailbox this comes from, so an answer to it is lost.${p.ask ? ` Please ask ${p.ask} instead.` : ' Please ask an owner of your museum instead.'}`]
  const para = (s: string, style = 'margin:0 0 16px;font-size:16px;line-height:25px;color:#15171c') => `<p style="${style}">${esc(s)}</p>`
  return {
    to: p.to, subject: flat(p.subject).slice(0, 150),
    text: `${[...p.lines, ...(p.press ? [`${p.press.words}:\n${p.press.to}`] : []), ...(p.after ?? []), '--', ...foot].join('\n\n')}\n`,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${esc(flat(p.subject))}</title></head>
<body style="margin:0;padding:0;background:#f4f5f7;${FONT}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td bgcolor="#28308c" style="padding:20px 32px;background:#28308c;background-image:linear-gradient(100deg,#12163a 0%,#28308c 42%,#6a2360 74%,#9a3626 100%);color:#ffffff;font-size:18px;font-weight:700;${FONT}">Sutradhar</td></tr>
<tr><td style="padding:32px 32px 16px;${FONT}"><h1 style="margin:0 0 16px;font-size:24px;line-height:31px;color:#15171c">${esc(flat(p.subject))}</h1>
${p.lines.map((l) => para(l)).join('\n')}
${p.press ? `<p style="margin:24px 0"><a href="${esc(p.press.to)}" style="display:inline-block;background:#2340b8;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:12px 22px;border-radius:8px">${esc(p.press.words)}</a></p>
<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:#565c68">If the button does not work, copy this address into your browser:<br><span style="word-break:break-all">${esc(p.press.to)}</span></p>` : ''}
${(p.after ?? []).map((l) => para(l)).join('\n')}</td></tr>
<tr><td style="padding:16px 32px 28px;border-top:1px solid #dadde3;${FONT}">${foot.map((l) => para(l, 'margin:0;font-size:13px;line-height:20px;color:#565c68')).join('')}</td></tr>
</table></td></tr></table></body></html>`,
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
export const admitted = (to: string, by: string, what: string): Letter => letter({ to, ask: by, subject: 'You can come in now', lines: [`${by} has said yes to your request. ${what}`], press: { words: 'Open Sutradhar', to: home() } })
