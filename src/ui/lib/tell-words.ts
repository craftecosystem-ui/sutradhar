/** What the maker's page says. English is the approved design; Hindi has not been read by a second person yet. Other languages fall back to English. */
const en = {
  about: (t: string) => `Tell us about ${t}`, own: 'Speak in your own language.', speak: 'Speak',
  hears: 'We are listening', how: 'How did you make it? Who taught you?', stop: 'Stop',
  right: 'Is this right?', listen: 'Listen to your words, then send them.', send: 'Send to the museum', again: 'Speak again',
  sends: 'Sending', wait: 'Please keep this page open.',
  thanks: 'Thank you', first: 'You will see it before anyone else does.', another: 'Tell another story',
  yours: 'Your words', museumWrote: 'The museum wrote this from your story. May it show it to visitors?', yes: 'Yes, show it', no: 'No, do not show it', saidYes: 'You said yes.', saidNo: 'You said no. It is not shown.', waits: 'The museum has it. It will ask you before showing anything.', take: 'Take it back', takeSure: 'Take this story back? The museum loses your words and your voice.', keepIt: 'Leave it there',
  sound: 'Your recording', loading: 'One moment', retry: 'Try again', choose: 'Choose a recording',
  noMic: 'The telephone did not allow the microphone. Allow it for this page in the settings, or choose a recording.', noRecorder: 'This telephone cannot record here. Record with its own app, then choose the recording.',
  noLine: 'There is no connection just now. Your words are kept in this telephone. Try again later.', tooBig: 'This recording is too long. Please tell it in parts.', nothing: 'Nothing was heard. Please try again.', failed: 'That did not work. Your words are still here. Please try again.', changed: 'The museum has changed the text meanwhile. Please read it again.',
  noLink: 'This link does not work', askMuseum: 'Open the whole link that the museum sent you, or ask them for a new one.', ended: 'This link has ended', notYet: 'This page does not work yet', later: 'The museum cannot take stories yet.', museum: 'For',
}
export type Words = typeof en
const hi: Words = {
  about: (t) => `${t} के बारे में हमें बताइए`, own: 'अपनी भाषा में बोलिए।', speak: 'बोलिए',
  hears: 'हम सुन रहे हैं', how: 'आपने इसे कैसे बनाया? आपको किसने सिखाया?', stop: 'रोकिए',
  right: 'क्या यह ठीक है?', listen: 'अपनी बात सुनिए, फिर भेजिए।', send: 'संग्रहालय को भेजिए', again: 'फिर से बोलिए',
  sends: 'भेजा जा रहा है', wait: 'कृपया यह पृष्ठ खुला रखिए।',
  thanks: 'धन्यवाद', first: 'सबसे पहले आप इसे देखेंगे।', another: 'एक और कहानी सुनाइए',
  yours: 'आपके शब्द', museumWrote: 'संग्रहालय ने आपकी कहानी से यह लिखा है। क्या इसे दर्शकों को दिखाया जाए?', yes: 'हाँ, दिखाइए', no: 'नहीं, मत दिखाइए', saidYes: 'आपने हाँ कहा।', saidNo: 'आपने नहीं कहा। यह दिखाया नहीं जाएगा।', waits: 'संग्रहालय को मिल गया है। कुछ भी दिखाने से पहले आपसे पूछा जाएगा।', take: 'वापस लीजिए', takeSure: 'यह कहानी वापस लेनी है? संग्रहालय के पास आपके शब्द और आपकी आवाज़ नहीं रहेंगे।', keepIt: 'रहने दीजिए',
  sound: 'आपकी रिकॉर्डिंग', loading: 'एक क्षण', retry: 'फिर कोशिश कीजिए', choose: 'रिकॉर्डिंग चुनिए',
  noMic: 'फ़ोन ने माइक्रोफ़ोन की अनुमति नहीं दी। सेटिंग में इस पृष्ठ को अनुमति दीजिए, या कोई रिकॉर्डिंग चुनिए।', noRecorder: 'यह फ़ोन यहाँ रिकॉर्ड नहीं कर सकता। फ़ोन के अपने ऐप से रिकॉर्ड कीजिए, फिर रिकॉर्डिंग चुनिए।',
  noLine: 'अभी इंटरनेट नहीं है। आपकी बात इस फ़ोन में रखी है। बाद में फिर कोशिश कीजिए।', tooBig: 'यह रिकॉर्डिंग बहुत लंबी है। कृपया इसे हिस्सों में सुनाइए।', nothing: 'कुछ सुनाई नहीं दिया। कृपया फिर कोशिश कीजिए।', failed: 'यह नहीं हो पाया। आपकी बात अभी यहीं है। कृपया फिर कोशिश कीजिए।', changed: 'इस बीच संग्रहालय ने लेख बदल दिया है। कृपया फिर से पढ़िए।',
  noLink: 'यह लिंक काम नहीं करता', askMuseum: 'संग्रहालय का भेजा पूरा लिंक खोलिए, या उनसे नया लिंक माँगिए।', ended: 'यह लिंक समाप्त हो गया है', notYet: 'यह पृष्ठ अभी काम नहीं करता', later: 'संग्रहालय अभी कहानियाँ नहीं ले सकता।', museum: 'संग्रहालय:',
}
const ALL: Record<string, Words> = { en, hi }
export const TELL_LANGUAGES = Object.keys(ALL)
export const wordsFor = (lang: string | undefined): { w: Words; lang: string } => (lang && ALL[lang] ? { w: ALL[lang], lang } : { w: en, lang: 'en' })
