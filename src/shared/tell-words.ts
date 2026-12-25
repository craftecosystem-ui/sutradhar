/**
 * What the maker's page says, language by language. The server reads it too: a page is open in a language only once an owner of the
 * museum has read exactly these words and allowed them, so any change of a word here shuts that language until somebody has read it again.
 * There is no falling back to another language: who agrees to something they cannot read has not agreed.
 * {title}, {museum} and {ask} are filled in. Whoever adds a language writes all of it.
 */
import type { ConsentUse } from './types'

const en = {
  about: 'Tell us about {title}', own: 'Speak in your own language.', speak: 'Speak',
  // what the maker agrees to: this part is kept, word for word, as what they said yes to
  before: 'Before you speak',
  keeps: 'If you agree, {museum} keeps your recording and writes down what you say. The people who work on the museum can hear it and read it.',
  first: 'Nothing is shown to visitors before you have read the words and said yes to them.',
  ticks: 'Tick only what you allow. You may leave all of it empty: then your story is only kept and heard there.',
  listen: 'The computer of a company may turn my recording into written words. If this stays empty, a person writes them down and the recording is sent to no company.',
  site: 'My words may be shown on the museum’s website. Anybody can read them there.',
  translate: 'My words may be translated, also by the computer of a company.',
  voice: 'My words may be read aloud, also by a computer’s voice.',
  agents: 'Computer programs that help the museum, also those of companies, may read my words.',
  back: 'You can take back everything at any time, with this same link, also when it has ended. Then your recording and your words are deleted, and the museum takes them off its website.',
  copies: 'Copies that other people have made, and old safety copies of the museum, are not changed by that.',
  whom: 'If you want to ask something: {ask}', agree: 'I agree',
  // afterwards
  agreed: 'What you agreed to', change: 'Change it', placed: 'Your words are in the museum already. To take back a part, take back the story.',
  all: 'Take everything back', allSure: 'Take back all that you told with this link? Your recordings and your words are deleted, and the museum takes them off its website.', taken: 'It is taken back.', still: 'You can still take back what you told.',
  hears: 'We are listening', how: 'How did you make it? Who taught you?', stop: 'Stop',
  right: 'Is this right?', hearIt: 'Listen to your words, then send them.', send: 'Send to the museum', again: 'Speak again',
  sends: 'Sending', wait: 'Please keep this page open.',
  thanks: 'Thank you', seen: 'You will see it before any visitor does.', another: 'Tell another story',
  yours: 'Your words', wrote: 'The museum wrote this from your story. May it be used as you allowed?', yes: 'Yes', no: 'No', saidYes: 'You said yes.', saidNo: 'You said no. It is not used.', waits: 'The museum has it. It will ask you before showing anything.', take: 'Take it back', takeSure: 'Take this story back? Your recording and your words are deleted, and the museum takes them off its website.', keepIt: 'Leave it there',
  sound: 'Your recording', loading: 'One moment', retry: 'Try again', choose: 'Choose a recording',
  noMic: 'The telephone did not allow the microphone. Allow it for this page in the settings, or choose a recording.', noRecorder: 'This telephone cannot record here. Record with its own app, then choose the recording.',
  noLine: 'There is no connection just now. Your words are kept in this telephone. Try again later.', tooBig: 'This recording is too long. Please tell it in parts.', nothing: 'Nothing was heard. Please try again.', failed: 'That did not work. Please try again.', changed: 'The museum has changed the words meanwhile. Please read them again.',
  noLink: 'This link does not work', askMuseum: 'Open the whole link that the museum sent you, or ask them for a new one.', ended: 'This link has ended', shut: 'This page is closed just now', later: 'Please ask the museum.', museum: 'For {museum}',
}
export type TellWords = typeof en
const hi: TellWords = {
  about: '{title} के बारे में हमें बताइए', own: 'अपनी भाषा में बोलिए।', speak: 'बोलिए',
  before: 'बोलने से पहले',
  keeps: 'अगर आप सहमत हैं, तो {museum} आपकी रिकॉर्डिंग अपने पास रखेगा और आपकी कही बात लिखेगा। संग्रहालय में काम करने वाले लोग उसे सुन और पढ़ सकते हैं।',
  first: 'जब तक आप लिखे हुए शब्द पढ़कर हाँ नहीं कहते, तब तक दर्शकों को कुछ नहीं दिखाया जाएगा।',
  ticks: 'केवल उसी पर निशान लगाइए जिसकी आप अनुमति देते हैं। आप सब कुछ खाली भी छोड़ सकते हैं: तब आपकी कहानी केवल वहाँ रखी और सुनी जाएगी।',
  listen: 'किसी कंपनी का कंप्यूटर मेरी रिकॉर्डिंग को लिखे हुए शब्दों में बदल सकता है। यह खाली रहे, तो कोई व्यक्ति उन्हें लिखेगा और रिकॉर्डिंग किसी कंपनी को नहीं भेजी जाएगी।',
  site: 'मेरे शब्द संग्रहालय की वेबसाइट पर दिखाए जा सकते हैं। वहाँ उन्हें कोई भी पढ़ सकता है।',
  translate: 'मेरे शब्दों का अनुवाद किया जा सकता है, किसी कंपनी के कंप्यूटर से भी।',
  voice: 'मेरे शब्द बोलकर सुनाए जा सकते हैं, कंप्यूटर की आवाज़ में भी।',
  agents: 'संग्रहालय की मदद करने वाले कंप्यूटर प्रोग्राम, कंपनियों के भी, मेरे शब्द पढ़ सकते हैं।',
  back: 'आप कभी भी सब कुछ वापस ले सकते हैं, इसी लिंक से, लिंक समाप्त होने के बाद भी। तब आपकी रिकॉर्डिंग और आपके शब्द मिटा दिए जाएँगे, और संग्रहालय उन्हें अपनी वेबसाइट से हटा देगा।',
  copies: 'दूसरे लोगों ने जो नकलें बना ली हैं, और संग्रहालय की पुरानी सुरक्षा प्रतियाँ, वे इससे नहीं बदलतीं।',
  whom: 'कुछ पूछना हो तो: {ask}', agree: 'मैं सहमत हूँ',
  agreed: 'आपने किन बातों की अनुमति दी', change: 'बदलिए', placed: 'आपके शब्द संग्रहालय में लग चुके हैं। अनुमति का कोई हिस्सा वापस लेने के लिए कहानी वापस लीजिए।',
  all: 'सब कुछ वापस लीजिए', allSure: 'इस लिंक से आपने जो कुछ बताया, वह सब वापस लेना है? आपकी रिकॉर्डिंग और आपके शब्द मिटा दिए जाएँगे, और संग्रहालय उन्हें अपनी वेबसाइट से हटा देगा।', taken: 'यह वापस ले लिया गया है।', still: 'आपने जो बताया, उसे आप अब भी वापस ले सकते हैं।',
  hears: 'हम सुन रहे हैं', how: 'आपने इसे कैसे बनाया? आपको किसने सिखाया?', stop: 'रोकिए',
  right: 'क्या यह ठीक है?', hearIt: 'अपनी बात सुनिए, फिर भेजिए।', send: 'संग्रहालय को भेजिए', again: 'फिर से बोलिए',
  sends: 'भेजा जा रहा है', wait: 'कृपया यह पृष्ठ खुला रखिए।',
  thanks: 'धन्यवाद', seen: 'दर्शकों से पहले आप इसे देखेंगे।', another: 'एक और कहानी सुनाइए',
  yours: 'आपके शब्द', wrote: 'संग्रहालय ने आपकी कहानी से यह लिखा है। क्या इसका उपयोग वैसे किया जाए जैसे आपने अनुमति दी है?', yes: 'हाँ', no: 'नहीं', saidYes: 'आपने हाँ कहा।', saidNo: 'आपने नहीं कहा। इसका उपयोग नहीं होगा।', waits: 'संग्रहालय को मिल गया है। कुछ भी दिखाने से पहले आपसे पूछा जाएगा।', take: 'वापस लीजिए', takeSure: 'यह कहानी वापस लेनी है? आपकी रिकॉर्डिंग और आपके शब्द मिटा दिए जाएँगे, और संग्रहालय उन्हें अपनी वेबसाइट से हटा देगा।', keepIt: 'रहने दीजिए',
  sound: 'आपकी रिकॉर्डिंग', loading: 'एक क्षण', retry: 'फिर कोशिश कीजिए', choose: 'रिकॉर्डिंग चुनिए',
  noMic: 'फ़ोन ने माइक्रोफ़ोन की अनुमति नहीं दी। सेटिंग में इस पृष्ठ को अनुमति दीजिए, या कोई रिकॉर्डिंग चुनिए।', noRecorder: 'यह फ़ोन यहाँ रिकॉर्ड नहीं कर सकता। फ़ोन के अपने ऐप से रिकॉर्ड कीजिए, फिर रिकॉर्डिंग चुनिए।',
  noLine: 'अभी इंटरनेट नहीं है। आपकी बात इस फ़ोन में रखी है। बाद में फिर कोशिश कीजिए।', tooBig: 'यह रिकॉर्डिंग बहुत लंबी है। कृपया इसे हिस्सों में सुनाइए।', nothing: 'कुछ सुनाई नहीं दिया। कृपया फिर कोशिश कीजिए।', failed: 'यह नहीं हो पाया। कृपया फिर कोशिश कीजिए।', changed: 'इस बीच संग्रहालय ने शब्द बदल दिए हैं। कृपया फिर से पढ़िए।',
  noLink: 'यह लिंक काम नहीं करता', askMuseum: 'संग्रहालय का भेजा पूरा लिंक खोलिए, या उनसे नया लिंक माँगिए।', ended: 'यह लिंक समाप्त हो गया है', shut: 'यह पृष्ठ अभी बंद है', later: 'कृपया संग्रहालय से पूछिए।', museum: '{museum} के लिए',
}
export const TELL: Readonly<Record<string, TellWords>> = { en, hi }
export const tellWords = (lang: string): TellWords | null => (Object.hasOwn(TELL, lang) ? TELL[lang] : null)

export interface Filled { museum: string; title: string; ask: string }
export const fill = (s: string, x: Partial<Filled>): string => s.replace(/\{(museum|title|ask)\}/g, (all, k: keyof Filled) => x[k] ?? all)
export const CONSENT_USES: readonly ConsentUse[] = ['listen', 'site', 'translate', 'voice', 'agents']
/** The part above the choices, and the part below: the page shows these, and `consentText` keeps them. */
export const consentParts = (w: TellWords, x: Filled) => ({ head: w.before, above: [w.keeps, w.first, w.ticks].map((s) => fill(s, x)), below: [w.back, w.copies, fill(w.whom, x)] })
/** Exactly what the maker saw when they pressed, with what was ticked and what was not. */
export function consentText(w: TellWords, x: Filled, uses: readonly ConsentUse[]): string {
  const p = consentParts(w, x)
  return [p.head, ...p.above, ...CONSENT_USES.map((u) => `${uses.includes(u) ? '☑' : '☐'} ${w[u]}`), ...p.below, `[${w.agree}]`].join('\n')
}
/** All of a language as one text: what an owner reads and allows. Its sum is what is written down beside the allowing. */
export const wholeText = (w: TellWords): string => (Object.keys(en) as (keyof TellWords)[]).map((k) => `${k}: ${w[k]}`).join('\n')
