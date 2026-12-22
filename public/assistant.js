/* The Hilly Studios message engine. No outside AI: everything here runs on the visitor's own device.
   It reads English, Nepali and Hindi (also typed in English letters), forgives spelling mistakes, picks the details out of a
   message, asks for what is missing, and writes one clear WhatsApp message for Aadarsh.
   Edit ANSWERS freely, but only with facts the studio has confirmed. Anything it doesn't know is passed to Aadarsh. */
(() => {
const $ = i => document.getElementById(i), HS = window.HS, { kinds, contact } = HS, box = $('chat'), log = $('log'), inp = $('q-in'), form = $('q-form');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- words ---------- */
const FIVE = ['en', 'ne', 'hi', 'ne-latn', 'hi-latn'], five = (...a) => Object.fromEntries(FIVE.map((k, i) => [k, a[i]]));
const NAMES = { ne: 'Nepali', hi: 'Hindi', 'ne-latn': 'Nepali', 'hi-latn': 'Hindi' };
const T = {
  hi: five("Hi! I'm the automatic helper. Ask me anything, or tell me what you need and I'll write your request for Aadarsh. English, Nepali or Hindi is fine.", 'नमस्ते! म यो पेजको स्वचालित सहायक हुँ। जे पनि सोध्नुहोस्, वा के चाहिन्छ भन्नुहोस्, म Aadarsh को लागि सन्देश लेखिदिन्छु।', 'नमस्ते! मैं इस पेज का ऑटोमैटिक सहायक हूं। कुछ भी पूछिए, या बताइए क्या चाहिए, मैं Aadarsh के लिए संदेश लिख दूंगा।', 'Namaste! Ma yo page ko automatic helper hu. Je pani sodhnus, wa ke chahincha bhannus, ma Aadarsh ko lagi message lekhidinchu.', 'Namaste! Main is page ka automatic helper hoon. Kuch bhi poochiye, ya bataiye kya chahiye, main Aadarsh ke liye message likh dunga.'),
  got: five('Got it', 'हुन्छ', 'ठीक है', 'Huncha', 'Theek hai'),
  kind: five('What do you need?', 'तपाईंलाई के चाहिन्छ?', 'आपको क्या चाहिए?', 'Tapailai ke chahincha?', 'Aapko kya chahiye?'),
  type: five('What kind?', 'कुन किसिमको?', 'किस तरह का?', 'Kun kisim ko?', 'Kis tarah ka?'),
  idea: five('Tell me about it in a line or two. What is it about, and who should see it?', 'एक दुई लाइनमा भन्नुहोस्। यो केको बारेमा हो, र कसले हेर्नुपर्छ?', 'एक दो लाइन में बताइए। यह किस बारे में है, और इसे कौन देखेगा?', 'Ek dui line ma bhannus. Yo ke ko barema ho, ra kasle herne ho?', 'Ek do line mein bataiye. Yeh kis baare mein hai, aur ise kaun dekhega?'),
  when: five('When do you need it?', 'कहिलेसम्म चाहिन्छ?', 'यह कब तक चाहिए?', 'Kahile samma chahincha?', 'Yeh kab tak chahiye?'),
  budget: five('Do you have a budget in mind?', 'बजेट सोच्नुभएको छ?', 'क्या आपने कोई बजट सोचा है?', 'Budget sochnu bhako cha?', 'Kya aapne koi budget socha hai?'),
  name: five("Last one. What's your name, and your brand if you have one?", 'अन्तिम प्रश्न। तपाईंको नाम के हो? ब्रान्ड छ भने त्यो पनि।', 'आखिरी सवाल। आपका नाम क्या है? ब्रांड हो तो वह भी।', 'Antim prashna. Tapai ko naam ke ho? Brand cha bhane tyo pani.', 'Aakhri sawaal. Aapka naam kya hai? Brand ho to woh bhi.'),
  more: five("Can you say a little more? Aadarsh needs to know what it's about before he can help.", 'अलि बढी भन्नुहोस् न। यो केको बारेमा हो?', 'थोड़ा और बताइए। यह किस बारे में है?', 'Ali badhi bhannus na. Yo ke ko barema ho?', 'Thoda aur bataiye. Yeh kis baare mein hai?'),
  done: five("That's clear. This is what Aadarsh will get:", 'हुन्छ। Aadarsh ले यो सन्देश पाउनुहुन्छ:', 'ठीक है। Aadarsh को यह संदेश मिलेगा:', 'Huncha. Aadarsh le yo message paunu huncha:', 'Theek hai. Aadarsh ko yeh message milega:'),
  look: five("No problem, take your time. Have a look at our work, and come back when you're ready to start.", 'हतार छैन। हाम्रो काम हेर्नुहोस्, र तयार भएपछि फर्कनुहोस्।', 'कोई जल्दी नहीं। हमारा काम देखिए, और तैयार होने पर वापस आइए।', 'Hatar chaina. Hamro kaam hernus, ra ready bhayepachi farkinus.', 'Koi jaldi nahin. Hamara kaam dekhiye, aur ready hone par wapas aaiye.'),
  wa: five('WhatsApp is opening. Press send there to finish.', 'WhatsApp खुल्दैछ। त्यहाँ send थिच्नुहोस्।', 'WhatsApp खुल रहा है। वहां send दबाइए।', 'WhatsApp khuldai cha. Tyaha send thichnus.', 'WhatsApp khul raha hai. Wahan send dabaiye.'),
  pass: five("I don't want to guess on that one. I can pass it to Aadarsh.", 'यसमा म अनुमान गर्दिनँ। म यो प्रश्न Aadarsh लाई पठाइदिन सक्छु।', 'इस पर मैं अंदाज़ा नहीं लगाऊंगा। मैं यह सवाल Aadarsh तक पहुंचा सकता हूं।', 'Yesma ma guess gardina. Ma yo prashna Aadarsh lai pathaidina sakchu.', 'Is par main guess nahin karunga. Main yeh sawaal Aadarsh tak pahuncha sakta hoon.'),
  who: five("Sure. What's your name?", 'हुन्छ। तपाईंको नाम के हो?', 'ठीक है। आपका नाम क्या है?', 'Huncha. Tapai ko naam ke ho?', 'Theek hai. Aapka naam kya hai?'),
  back: five('Back to your request.', 'अब तपाईंको कुरामा फर्कौं।', 'अब आपकी रिक्वेस्ट पर वापस।', 'Aba tapai ko kura ma farkau.', 'Ab aapki request par wapas.'),
  hello: five('Hi! Ask me anything, or tell me what you need.', 'नमस्ते! जे पनि सोध्नुहोस्, वा के चाहिन्छ भन्नुहोस्।', 'नमस्ते! कुछ भी पूछिए, या बताइए क्या चाहिए।', 'Namaste! Je pani sodhnus, wa ke chahincha bhannus.', 'Namaste! Kuch bhi poochiye, ya bataiye kya chahiye.'),
  welcome: five('Any time.', 'स्वागत छ।', 'आपका स्वागत है।', 'Swagat cha.', 'Aapka swagat hai.'),
  huh: five('Tell me a little more, or pick one of these.', 'अलि बढी भन्नुहोस्, वा यीमध्ये एउटा छान्नुहोस्।', 'थोड़ा और बताइए, या इनमें से एक चुनिए।', 'Ali badhi bhannus, wa yi madhye euta channus.', 'Thoda aur bataiye, ya inme se ek chuniye.'),
  again: five('Welcome back. Your chat is still here.', 'फेरि स्वागत छ। तपाईंको कुरा यहीँ छ।', 'वापसी पर स्वागत है। आपकी चैट यहीं है।', 'Feri swagat cha. Tapai ko chat yahi cha.', 'Wapsi par swagat hai. Aapki chat yahin hai.'),
  ready: five('Pick one and change it as you like.', 'एउटा छान्नुहोस्, पछि बदल्न मिल्छ।', 'एक चुनिए, बाद में बदल सकते हैं।', 'Euta channus, pachi badalna milcha.', 'Ek chuniye, baad mein badal sakte hain.'),
  added: five('Added to your message.', 'तपाईंको सन्देशमा थपियो।', 'आपके संदेश में जोड़ दिया।', 'Tapai ko message ma thapiyo.', 'Aapke message mein jod diya.'),
  undo: five('Okay, one step back.', 'हुन्छ, एक कदम पछि।', 'ठीक है, एक कदम पीछे।', 'Huncha, ek step pachi.', 'Theek hai, ek step peeche.')
};
/* buttons: an id for the engine, a label for the visitor */
const B = {
  start: five('Start a request', 'अनुरोध सुरु गर्नुहोस्', 'रिक्वेस्ट शुरू करें', 'Request suru garau', 'Request shuru karein'), price: five('What does it cost?', 'कति पर्छ?', 'कितना खर्च होगा?', 'Kati parcha?', 'Kitna kharcha hoga?'),
  time: five('How long does it take?', 'कति समय लाग्छ?', 'कितना समय लगता है?', 'Kati time lagcha?', 'Kitna time lagta hai?'), how: five('How does it work?', 'कसरी काम हुन्छ?', 'यह कैसे काम करता है?', 'Kasari kaam huncha?', 'Yeh kaise kaam karta hai?'),
  ready: five('Ready-made messages', 'तयार सन्देशहरू', 'तैयार संदेश', 'Ready-made messages', 'Ready-made messages'), work: five('See our work', 'हाम्रो काम हेर्नुहोस्', 'हमारा काम देखें', 'Hamro kaam herne', 'Hamara kaam dekhein'),
  pass: five('Pass it on', 'पठाइदिनुहोस्', 'पहुंचा दीजिए', 'Pathaidinus', 'Pahuncha dijiye'), form: five('Change it in the form', 'फारममा बदल्नुहोस्', 'फॉर्म में बदलें', 'Form ma badalne', 'Form mein badlein'),
  again: five('Start again', 'फेरि सुरु गर्नुहोस्', 'फिर से शुरू करें', 'Feri suru garne', 'Phir se shuru karein'), go: five("I'm ready now", 'अब म तयार छु', 'अब मैं तैयार हूं', 'Aba ma ready chu', 'Ab main ready hoon'),
  undo: five('Go back one step', 'एक कदम पछि', 'एक कदम पीछे', 'Ek step pachi', 'Ek step peeche'), carry: five('Carry on', 'जारी राख्नुहोस्', 'जारी रखें', 'Jari rakhne', 'Jaari rakhein')
};
const LOOKING = 'Just looking for now', UNSURE = 'Not sure yet';
const PICK = { /* labels in Nepali and Hindi for the fixed choices; the message to Aadarsh stays in English */
  'Animation': ['एनिमेसन', 'एनिमेशन'], 'Web design': ['वेबसाइट', 'वेबसाइट'], 'Editing': ['भिडियो एडिटिङ', 'वीडियो एडिटिंग'], 'Paid promotion': ['प्रचार', 'प्रमोशन'],
  'Brand film': ['ब्रान्ड फिल्म', 'ब्रांड फिल्म'], 'Story short': ['कथा', 'कहानी'], 'Place film': ['ठाउँको फिल्म', 'जगह की फिल्म'], 'Event promo': ['कार्यक्रमको प्रोमो', 'इवेंट प्रोमो'], 'Character or mascot': ['पात्र वा मास्कट', 'कैरेक्टर या मैस्कॉट'], 'Something else': ['अरू केही', 'कुछ और'],
  'Business website': ['व्यवसायको वेबसाइट', 'बिज़नेस वेबसाइट'], 'Booking website': ['बुकिङ वेबसाइट', 'बुकिंग वेबसाइट'], 'Event page': ['कार्यक्रमको पेज', 'इवेंट पेज'], 'Portfolio': ['पोर्टफोलियो', 'पोर्टफोलियो'],
  'Reel or short': ['रिल वा सर्ट', 'रील या शॉर्ट'], 'YouTube video': ['युट्युब भिडियो', 'यूट्यूब वीडियो'], 'Event video': ['कार्यक्रमको भिडियो', 'इवेंट वीडियो'],
  'A film about us': ['हाम्रो बारेमा फिल्म', 'हमारे बारे में फिल्म'], 'Inside a story': ['कथाभित्र', 'कहानी के अंदर'], 'Event announcement': ['कार्यक्रमको सूचना', 'इवेंट की घोषणा'],
  'This week': ['यो हप्ता', 'इस हफ्ते'], 'This month': ['यो महिना', 'इस महीने'], 'Next month or later': ['अर्को महिना वा पछि', 'अगले महीने या बाद में'], [LOOKING]: ['अहिले हेर्दै मात्र', 'अभी बस देख रहे हैं'], [UNSURE]: ['अझै थाहा छैन', 'अभी पक्का नहीं']
};
const READY = [
  five('I need an animated promo for my event this month', 'मलाई यो महिना कार्यक्रमको लागि एनिमेसन प्रोमो चाहियो', 'मुझे इस महीने अपने इवेंट के लिए एनिमेशन प्रोमो चाहिए', 'Malai yo mahina event ko lagi animation promo chahiyo', 'Mujhe is mahine apne event ke liye animation promo chahiye'),
  five('I want a booking website for my homestay', 'मेरो होमस्टेको लागि बुकिङ वेबसाइट चाहियो', 'मुझे अपने होमस्टे के लिए बुकिंग वेबसाइट चाहिए', 'Mero homestay ko lagi booking website chahiyo', 'Mujhe apne homestay ke liye booking website chahiye'),
  five('I have clips and need a reel edited', 'मसँग भिडियो छन्, एउटा रिल एडिट गर्नु छ', 'मेरे पास क्लिप हैं, एक रील एडिट करानी है', 'Ma sanga clips cha, euta reel edit garnu cha', 'Mere paas clips hain, ek reel edit karwani hai'),
  five('I want to promote my café in one of your films', 'मेरो क्याफेको प्रचार तपाईंहरूको फिल्ममा गर्न चाहन्छु', 'मैं अपने कैफे का प्रमोशन आपकी फिल्म में करना चाहता हूं', 'Mero cafe ko promotion tapai haru ko film ma garna chahanchu', 'Main apne cafe ka promotion aapki film mein karna chahta hoon')
];

/* ---------- what it can answer. `k` are the words and phrases it listens for, split by commas; a phrase counts most, ! counts double ---------- */
const ANSWERS = [
  { id: 'price', name: 'price', k: '!price, !cost, pricing, charge, charges, !rate, !rates, how much, fee, fees, quote, expensive, cheap, cheapest, for free, kati parcha, kati lagcha, kati paisa, paisa, kitna kharcha, kitna lagega, kitna paisa, kitne ka, kitna hoga, kharcha, daam, kimat, कति पर्छ, कति लाग्छ, कति पैसा, मूल्य, पैसा, कितना खर्च, कितना लगेगा, कितने का, कीमत, दाम, रेट', next: ['start'],
    a: five('It depends on the length, the style and how much we build. Tell me what you need and Aadarsh replies with an exact price.', 'यो लम्बाइ, शैली र कति काम छ त्यसमा भर पर्छ। के चाहिन्छ भन्नुहोस्, Aadarsh ले ठ्याक्कै मूल्य पठाउनुहुन्छ।', 'यह लंबाई, स्टाइल और काम कितना है, इस पर निर्भर करता है। बताइए क्या चाहिए, Aadarsh सही कीमत भेज देंगे।', 'Yo lambai, style ra kati kaam cha tesma bhar parcha. Ke chahincha bhannus, Aadarsh le thyakkai price pathaunu huncha.', 'Yeh lambai, style aur kaam kitna hai, us par depend karta hai. Bataiye kya chahiye, Aadarsh sahi price bhej denge.') },
  { id: 'time', name: 'delivery time', k: 'how long, how many days, how many weeks, how fast, how soon, delivery, delivered, deadline, turnaround, kati din, kati time, kati samaya, kahile dincha, kitne din, kitna time, kab tak, कति दिन, कति समय, कहिले दिनु, कितने दिन, कितना समय, कब तक, डिलिभरी', next: ['start'],
    a: five('That depends on the work. Tell me when you need it and Aadarsh will say if it fits.', 'यो काममा भर पर्छ। कहिलेसम्म चाहिन्छ भन्नुहोस्, मिल्छ कि मिल्दैन Aadarsh ले भन्नुहुन्छ।', 'यह काम पर निर्भर करता है। बताइए कब तक चाहिए, Aadarsh बता देंगे कि हो पाएगा या नहीं।', 'Yo kaam ma bhar parcha. Kahile samma chahincha bhannus, milcha ki mildaina Aadarsh le bhannu huncha.', 'Yeh kaam par depend karta hai. Bataiye kab tak chahiye, Aadarsh bata denge ki ho payega ya nahin.') },
  { id: 'changes', name: 'changes', k: '!changes, change something, !revision, !revisions, redo, correction, corrections, modify, dont like it, do not like it, badalna, badalna milcha, badal sakte, परिवर्तन, बदल्न, बदलाव, बदल सकते', next: ['start'],
    a: five('Your changes go in before delivery. Aadarsh confirms how many are included when he sends the price.', 'तपाईंले भन्नुभएका परिवर्तन डिलिभरीअघि नै गरिन्छ। कति पटक भन्ने कुरा Aadarsh ले मूल्यसँगै भन्नुहुन्छ।', 'आपके बदलाव डिलीवरी से पहले किए जाते हैं। कितनी बार, यह Aadarsh कीमत के साथ बताते हैं।', 'Tapai le bhannu bhako changes delivery aghi nai garincha. Kati patak bhanne kura Aadarsh le price sangai bhannu huncha.', 'Aapke changes delivery se pehle kiye jaate hain. Kitni baar, yeh Aadarsh price ke saath batate hain.') },
  { id: 'see', name: 'seeing it first', k: 'see it first, see it before, before you make, before you build, sample first, !preview, !draft, pahila herna, pehle dekh, पहिला हेर्न, पहले देख', next: ['start', 'how'],
    a: five("Yes. You see the story or the design first, before we build it. We also show you how it's going.", 'हजुर। बनाउनुअघि कथा वा डिजाइन पहिला हेर्न पाउनुहुन्छ। काम कसरी हुँदैछ त्यो पनि देखाउँछौं।', 'जी हां। बनाने से पहले आप कहानी या डिज़ाइन देखते हैं। काम कैसा चल रहा है, वह भी दिखाते हैं।', 'Hajur. Banaunu aghi story wa design pahila herna paunu huncha. Kaam kasari hudai cha tyo pani dekhauchau.', 'Ji haan. Banane se pehle aap story ya design dekhte hain. Kaam kaisa chal raha hai, woh bhi dikhate hain.') },
  { id: 'how', name: 'how it works', k: 'how does it work, how does this work, how do you work, how it works, how do i book, how to book, how can i book, how to order, how do i order, process, procedure, steps, kasari kaam, kasari book, kaise kaam, kaise book, kaise karte, कसरी काम, कसरी बुक, कैसे काम, कैसे बुक, प्रक्रिया', next: ['start', 'price'],
    a: five('You send a request. Aadarsh replies on WhatsApp with a price and a date. You see the story or design first, then we make it, add your changes and deliver.', 'तपाईं अनुरोध पठाउनुहुन्छ। Aadarsh ले WhatsApp मा मूल्य र मिति भन्नुहुन्छ। पहिला कथा वा डिजाइन हेर्नुहुन्छ, अनि हामी बनाउँछौं, तपाईंका परिवर्तन गर्छौं र दिन्छौं।', 'आप रिक्वेस्ट भेजते हैं। Aadarsh WhatsApp पर कीमत और तारीख बताते हैं। पहले आप कहानी या डिज़ाइन देखते हैं, फिर हम बनाते हैं, आपके बदलाव करते हैं और दे देते हैं।', 'Tapai request pathaunu huncha. Aadarsh le WhatsApp ma price ra date bhannu huncha. Pahila story wa design hernu huncha, ani hami banauchau, tapai ka changes garchau ra dinchau.', 'Aap request bhejte hain. Aadarsh WhatsApp par price aur date batate hain. Pehle aap story ya design dekhte hain, phir hum banate hain, aapke changes karte hain aur de dete hain.') },
  { id: 'work', name: 'past work', k: 'worked with, work with before, your clients, !client, !clients, !portfolio, example, examples, previous, past work, your work, show me, experience, kosko lagi, kaam herna, kiske saath, kaam dikhao, ग्राहक, काम हेर्न, काम देख, अनुभव', next: ['work', 'start'],
    a: five("We've worked with Sikkim Today, MyClub Foxland in Ranka and Sikkim Rising Star. Our films are on this page too.", 'हामीले Sikkim Today, Ranka को MyClub Foxland र Sikkim Rising Star सँग काम गरेका छौं। हाम्रा फिल्महरू यही पेजमा छन्।', 'हमने Sikkim Today, Ranka के MyClub Foxland और Sikkim Rising Star के साथ काम किया है। हमारी फिल्में इसी पेज पर हैं।', 'Hami le Sikkim Today, Ranka ko MyClub Foxland ra Sikkim Rising Star sanga kaam gareka chau. Hamra film haru yehi page ma chan.', 'Humne Sikkim Today, Ranka ke MyClub Foxland aur Sikkim Rising Star ke saath kaam kiya hai. Hamari films isi page par hain.') },
  { id: 'voice', name: 'language', k: '!language, !languages, !voice, voiceover, narration, narrator, dubbing, nepali ma, hindi mein, in nepali, in hindi, in english, bhasa, bhasha, awaz, awaaz, आवाज, आवाज़, भाषा, नेपालीमा, हिंदी में', next: ['start'],
    a: five('Nepali, Hindi, English or another language, or only music with no voice. You choose.', 'नेपाली, हिन्दी, अंग्रेजी वा अरू भाषा, वा आवाज बिना संगीत मात्र। तपाईं छान्नुहोस्।', 'नेपाली, हिंदी, अंग्रेज़ी या कोई और भाषा, या बिना आवाज़ सिर्फ संगीत। आप चुनिए।', 'Nepali, Hindi, English wa aru bhasa, wa awaz bina music matra. Tapai channus.', 'Nepali, Hindi, English ya koi aur bhasha, ya bina awaaz sirf music. Aap chuniye.') },
  { id: 'size', name: 'screen size', k: '!vertical, !horizontal, !square, what size, which size, what sizes, screen size, format, 9:16, 16:9, resolution, साइज, आकार', next: ['start'],
    a: five('Vertical for reels, wide for YouTube, or square. You choose.', 'रिलको लागि ठाडो, YouTube को लागि चौडा, वा वर्गाकार। तपाईं छान्नुहोस्।', 'रील के लिए वर्टिकल, YouTube के लिए चौड़ा, या स्क्वायर। आप चुनिए।', 'Reel ko lagi vertical, YouTube ko lagi wide, wa square. Tapai channus.', 'Reel ke liye vertical, YouTube ke liye wide, ya square. Aap chuniye.') },
  { id: 'pay', name: 'payment', k: '!payment, pay you, i pay, to pay, advance, !upi, !gpay, !phonepe, deposit, invoice, refund, kasari tirne, paise kaise, भुक्तानी, पैसा कसरी, भुगतान', next: ['start'],
    a: five('Aadarsh settles payment with you on WhatsApp.', 'भुक्तानीको कुरा Aadarsh ले WhatsApp मा मिलाउनुहुन्छ।', 'भुगतान की बात Aadarsh आपसे WhatsApp पर तय करते हैं।', 'Payment ko kura Aadarsh le WhatsApp ma milaunu huncha.', 'Payment ki baat Aadarsh aapse WhatsApp par tay karte hain.') },
  { id: 'bring', name: 'what to have ready', k: 'need from me, should i have ready, have ready, need to send, should i send, should i prepare, what to prepare, ke ke chahincha, kya kya chahiye, के के चाहिन्छ, क्या क्या चाहिए', next: ['start'],
    a: five('A rough idea is enough to start. Your name or logo, a few photos and the date all help.', 'सुरु गर्न मोटामोटी विचार भए पुग्छ। नाम वा लोगो, केही फोटो र मिति भए सजिलो हुन्छ।', 'शुरू करने के लिए मोटा-मोटा आइडिया काफी है। नाम या लोगो, कुछ फोटो और तारीख हो तो आसान रहता है।', 'Suru garna motamoti idea bhaye pugcha. Naam wa logo, kehi photo ra date bhaye sajilo huncha.', 'Shuru karne ke liye mota-mota idea kaafi hai. Naam ya logo, kuch photo aur date ho to aasaan rehta hai.') },
  { id: 'promo', name: 'paid promotion', k: 'paid promotion, !promotion, !promotions, !promote, advertise, advertisement, advert, ads, shout out, shoutout, collab, collaboration, prachar, vigyapan, प्रचार, प्रमोशन, विज्ञापन', next: ['start', 'price'],
    a: five('Your café, club, event or brand goes in one of our animated films: a whole film about you, a part inside a story, or an event announcement.', 'तपाईंको क्याफे, क्लब, कार्यक्रम वा ब्रान्ड हाम्रो एनिमेसन फिल्ममा आउँछ: पूरै फिल्म तपाईंको बारेमा, कथाभित्र एउटा भाग, वा कार्यक्रमको सूचना।', 'आपका कैफे, क्लब, इवेंट या ब्रांड हमारी एनिमेशन फिल्म में आता है: पूरी फिल्म आपके बारे में, कहानी के अंदर एक हिस्सा, या इवेंट की घोषणा।', 'Tapai ko cafe, club, event wa brand hamro animation film ma aaucha: purai film tapai ko barema, story bhitra euta bhaag, wa event ko suchana.', 'Aapka cafe, club, event ya brand hamari animation film mein aata hai: poori film aapke baare mein, kahani ke andar ek hissa, ya event ki ghoshna.') },
  { id: 'effects', name: 'website effects', k: 'website like this, site like this, effects like, !effects, 3d website, website have effects, yasto website, aisi website, यस्तै वेबसाइट, ऐसी वेबसाइट', next: ['start'],
    a: five('Yes, we make websites that move like this one, with 3D and scroll effects. There is a list on this page where you can tick the ones you like.', 'हजुर, हामी यस्तै चल्ने वेबसाइट बनाउँछौं, 3D र स्क्रोल इफेक्टसहित। यही पेजमा सूची छ, मन परेका छान्नुहोस्।', 'जी हां, हम ऐसी ही चलती-फिरती वेबसाइट बनाते हैं, 3D और स्क्रॉल इफेक्ट के साथ। इसी पेज पर लिस्ट है, जो पसंद हो चुनिए।', 'Hajur, hami yastai chalne website banauchau, 3D ra scroll effects sahit. Yehi page ma list cha, man pareko channus.', 'Ji haan, hum aisi hi chalti-phirti website banate hain, 3D aur scroll effects ke saath. Isi page par list hai, jo pasand ho chuniye.') },
  { id: 'keep', name: 'privacy', k: '!privacy, my data, my details, my number safe, do you store, do you save, keep my, डाटा, गोपनीयता', next: ['start'],
    a: five("What you type stays on your own device until you press send in WhatsApp. We don't keep a copy on a server.", 'तपाईंले लेखेको कुरा WhatsApp मा send नथिचेसम्म तपाईंकै फोनमा रहन्छ। हामी सर्भरमा राख्दैनौं।', 'आप जो लिखते हैं वह WhatsApp में send दबाने तक आपके ही फोन में रहता है। हम सर्वर पर कॉपी नहीं रखते।', 'Tapai le lekheko kura WhatsApp ma send nathiche samma tapai kai phone ma rahancha. Hami server ma rakhdainau.', 'Aap jo likhte hain woh WhatsApp mein send dabane tak aapke hi phone mein rehta hai. Hum server par copy nahin rakhte.') },
  { id: 'bot', name: '', k: 'are you real, real person, are you a bot, are you human, are you ai, are you an ai, is this ai, robot, chatgpt, timi ko ho, tapai ko ho, kaun ho, तपाईं को हो, आप कौन', next: ['start'],
    a: five("I'm an automatic helper on this page, not a person and not an AI. Aadarsh reads and answers everything you send.", 'म यो पेजको स्वचालित सहायक हुँ, मान्छे होइन। तपाईंले पठाएको कुरा Aadarsh आफैंले पढ्नुहुन्छ।', 'मैं इस पेज का ऑटोमैटिक सहायक हूं, इंसान नहीं। आप जो भेजते हैं उसे Aadarsh खुद पढ़ते हैं।', 'Ma yo page ko automatic helper hu, manche hoina. Tapai le pathayeko kura Aadarsh aafai le padhnu huncha.', 'Main is page ka automatic helper hoon, insaan nahin. Aap jo bhejte hain use Aadarsh khud padhte hain.') },
  { id: 'contact', name: 'contact', k: '!contact, phone number, whatsapp number, your number, call you, talk to, speak to, aadarsh, instagram, email, number dinus, number do, सम्पर्क, नम्बर, संपर्क, नंबर', next: ['start'],
    a: five("You can reach Aadarsh on WhatsApp at +91 94761 15605. Give me one line about what you need and I'll write the message for you.", 'Aadarsh लाई WhatsApp मा +91 94761 15605 मा भेट्न सकिन्छ। के चाहिन्छ एक लाइनमा भन्नुहोस्, म सन्देश लेखिदिन्छु।', 'Aadarsh WhatsApp पर +91 94761 15605 पर मिलेंगे। एक लाइन में बताइए क्या चाहिए, मैं संदेश लिख दूंगा।', 'Aadarsh lai WhatsApp ma +91 94761 15605 ma bhetna sakincha. Ke chahincha ek line ma bhannus, ma message lekhidinchu.', 'Aadarsh WhatsApp par +91 94761 15605 par milenge. Ek line mein bataiye kya chahiye, main message likh dunga.') },
  { id: 'services', name: 'services', k: '!service, !services, what do you do, what can you do, what do you offer, do you make, do you do, offer, animation, website, editing, mascot, reel, reels, cartoon, logo, ke ke garchau, kya karte, kya kya karte, सेवा, के गर्नुहुन्छ, के के गर्नुहुन्छ, क्या करते, एनिमेसन, एनिमेशन, वेबसाइट', next: ['start', 'price'],
    a: five('Animation, web design and editing, plus paid promotions for cafés, clubs, events and brands.', 'एनिमेसन, वेब डिजाइन र भिडियो एडिटिङ, साथै क्याफे, क्लब, कार्यक्रम र ब्रान्डको प्रचार।', 'एनिमेशन, वेब डिज़ाइन और वीडियो एडिटिंग, साथ में कैफे, क्लब, इवेंट और ब्रांड के लिए प्रमोशन।', 'Animation, web design ra video editing, sathai cafe, club, event ra brand ko promotion.', 'Animation, web design aur video editing, saath mein cafe, club, event aur brand ke liye promotion.') }
];

/* ---------- reading a message ---------- */
const NAG = /[\u0900-\u097f]/, west = s => s.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966);
const tidy = s => west(s.toLowerCase().normalize('NFC')).replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}₹:.\s]/gu, ' ').replace(/([a-z])\1{2,}/g, '$1$1').replace(/\.(\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
/* how many letters apart two words are, up to a limit */
function near(a, b, max) { if (Math.abs(a.length - b.length) > max) return false; let p = [...Array(b.length + 1).keys()], pp = p; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } if (Math.min(...c) > max) return false; pp = p; p = c; } return p[b.length] <= max; }
const APART = new Set(['changes charges', 'change charge', 'charges changes', 'charge change', 'rates dates', 'works words', 'price prince']);
const same = (w, k) => w === k || !APART.has(w + ' ' + k) && (NAG.test(k) ? w.startsWith(k) : k.length > 4 && (w.startsWith(k) || (w[0] === k[0] && near(w, k, k.length > 7 ? 2 : 1))));
const KEYS = ANSWERS.map(a => a.k.split(', ').map(x => ({ w: x[0] === '!' ? 2 : 1, p: x.replace('!', '').split(' ') })));
function find(t) { /* the best answer for a text, or null */
  const s = tidy(t), ws = s.split(' '); let best = null, top = 0;
  KEYS.forEach((keys, i) => { let n = 0; for (const { w, p } of keys) { if (p.length === 1) { if (ws.some(x => same(x, p[0]))) n += w; } else for (let j = 0; j <= ws.length - p.length; j++) if (p.every((q, z) => same(ws[j + z], q))) { n += 1 + p.length; break; } } if (n > top) { top = n; best = ANSWERS[i]; } });
  return best;
}
const isQ = t => /\?\s*$/.test(t) || /^(how|what|whats|when|where|why|who|which|can|could|do|does|is(?! (mahine|hafte|hafta|week|month))|are|will|would|kati|kitna|kitne|kahile|kasari|kaise|kab|kya|ke|kun)\b/i.test(t) || /\b(want to know|like to know|wondering)\b/i.test(t) || /^(कति|कसरी|के|कहिले|कुन|क्या|कैसे|कितन|कब|कौन)/.test(t);
/* which language is this typed in? '' when it can't tell */
function tongue(t) {
  if (NAG.test(t)) return /(है|हैं|चाहिए|मुझे|कितन|मेरे|मेरी|अपन|करना|करानी|कैसे|क्या|नहीं|हफ्ते|महीने)/.test(t) ? 'hi' : /(छ|चाहियो|लाई|लागि|गर्न|कति|मेरो|हाम्रो|तपाईं|भयो|छैन|महिना|हप्ता|भोलि|कसरी)/.test(t) ? 'ne' : /^(ne|hi)$/.test(lang) ? lang : 'ne';
  const s = tidy(t), c = re => (s.match(re) || []).length;
  const ne = c(/\b(ma|mero|malai|hamro|tapai|tapailai|timi|cha|chha|chau|chan|chahiyo|chahincha|garnu|garna|garne|garchau|lagi|kati|kasto|kahile|kasari|huncha|hudaina|bhannus|hajur|euta|yo|ra|dai|parcha|lagcha|milcha|naam|ho)\b/g), hi = c(/\b(mujhe|mera|mere|meri|apna|apne|apni|hamara|hamare|chahiye|banwana|banwani|kitna|kitne|karna|karwana|karwani|hai|hain|kya|kaise|kab|aap|bhaiya|ke|ki|ka|liye|mein|tak|yeh|hoga|sakte)\b/g);
  return ne + hi < 2 ? '' : ne >= hi ? 'ne-latn' : 'hi-latn';
}
const kindIn = t => { const s = tidy(t); return /web ?site|\bweb\b|\bsite\b|landing|online (store|menu)|portfolio page|वेबसाइट/.test(s) || s.split(' ').some(w => near(w, 'website', 2)) ? 'Web design' : /\bedit|एडिट|सम्पादन/.test(s) ? 'Editing' : /promot|advert|\bads?\b|shout ?out|collab|प्रचार|प्रमोशन|विज्ञापन/.test(s) ? 'Paid promotion' : /animat|cartoon|kartun|\bfilm|video|character|mascot|\b[23]d\b|story|एनिमे|कार्टु|कार्टू|फिल्म|भिडियो|वीडियो|मास्कट/.test(s) || s.split(' ').some(w => near(w, 'animation', 2)) ? 'Animation' : ''; };
const TYPES = [['Web design', 'Booking website', /book|reserv|बुकिङ|बुकिंग/], ['Web design', 'Event page', /event|festival|concert|karyakram|कार्यक्रम|इवेंट/], ['Web design', 'Portfolio', /portfolio|पोर्टफोलियो/], ['Web design', 'Business website', /business|company|shop|store|cafe|café|restaurant|pasal|dukan|hotel|school|व्यवसाय|पसल|दुकान|क्याफे|कैफे/],
  ['Editing', 'Reel or short', /reel|short|tiktok|रिल|रील/], ['Editing', 'YouTube video', /you ?tube|vlog|युट्युब|यूट्यूब/], ['Editing', 'Event video', /event|wedding|birthday|bihe|shaadi|विवाह|शादी|कार्यक्रम/],
  ['Paid promotion', 'Event announcement', /event|concert|festival|party|gig|कार्यक्रम|इवेंट/], ['Paid promotion', 'Inside a story', /inside|in one of your|in your (film|story|stories)|फिल्ममा|फिल्म में/],
  ['Animation', 'Character or mascot', /mascot|character|मास्कट|पात्र|कैरेक्टर/], ['Animation', 'Event promo', /event|concert|festival|party|gig|tournament|match|कार्यक्रम|इवेंट/], ['Animation', 'Place film', /homestay|home stay|resort|village|lake|\bplace|travel|tour|hotel|होमस्टे|गाउँ|गांव|ठाउँ/], ['Animation', 'Story short', /story|legend|folk|tale|katha|kahani|कथा|कहानी/], ['Animation', 'Brand film', /brand|company|business|product|shop|cafe|café|restaurant|ब्रान्ड|ब्रांड|क्याफे|कैफे|पसल|दुकान/]];
const typeIn = (t, kind) => { const s = tidy(t), h = TYPES.find(([k, , re]) => k === kind && re.test(s)); return h ? h[1] : ''; };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
/* money: "20k", "₹5,000", "2 lakh", "5000 rupees"; a bare number counts only when we asked */
function money(t, alone) {
  const s = west(t.toLowerCase()), U = { k: 1e3, thousand: 1e3, hajar: 1e3, hazar: 1e3, hazaar: 1e3, 'हजार': 1e3, 'हज़ार': 1e3, lakh: 1e5, lac: 1e5, 'लाख': 1e5 };
  const m = s.match(/(₹|\brs\.?|\binr|budget(?: is| of|:)?|बजेट|बजट)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand|hajar|hazaar|hazar|lakh|lac\b|हजार|हज़ार|लाख)?\s*(rupees|rupaiya|rupaye|rs\b|inr|रुपैयाँ|रुपये|रुपए|\/-)?/g); if (!m) return '';
  for (const x of m) { const q = x.match(/(₹|\brs\.?|\binr|budget(?: is| of|:)?|बजेट|बजट)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand|hajar|hazaar|hazar|lakh|lac\b|हजार|हज़ार|लाख)?\s*(rupees|rupaiya|rupaye|rs\b|inr|रुपैयाँ|रुपये|रुपए|\/-)?/); const n = parseFloat(q[2].replace(/,/g, '')) * (U[(q[3] || '').trim()] || 1); if ((q[1] || q[3] || q[4] || alone) && n >= 100) return inr(n); }
  return '';
}
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const nice = d => d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
/* dates: "next friday", "25 december", "in 10 days", "भोलि", "is hafte" */
function day(t, now = new Date()) {
  const s = tidy(t), at = n => { const d = new Date(now); d.setDate(d.getDate() + n); return d; }; let m;
  if (/just looking|only looking|no rush|hatar chaina|jaldi nahi/.test(s)) return LOOKING;
  if (/\b(tomorrow|bholi|kal tak)\b|भोलि/.test(s)) return nice(at(1)); if (/\b(today|aaja|aaj)\b|आज/.test(s)) return nice(now); if (/\b(asap|urgent|right away|chito|jaldi se)\b|छिटो/.test(s)) return 'As soon as possible';
  if ((m = s.match(/\b(?:in|within)?\s*(\d{1,2}|a|one|two|three)\s*(day|week|month|din|hapta|hafte)/)) && /\b(in|within|bhitra|andar|ma|mein)\b/.test(s)) { const n = { a: 1, one: 1, two: 2, three: 3 }[m[1]] || +m[1]; return nice(at(n * (/^(week|hapta|hafte)/.test(m[2]) ? 7 : m[2] === 'month' ? 30 : 1))); }
  if ((m = s.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? (${MONTHS.map(x => x.slice(0, 3)).join('|')})[a-z]*\\b`))) || (m = s.match(new RegExp(`\\b(${MONTHS.map(x => x.slice(0, 3)).join('|')})[a-z]* (\\d{1,2})(?:st|nd|rd|th)?\\b`)))) { const [a, b] = /^\d/.test(m[1]) ? [+m[1], m[2]] : [+m[2], m[1]], mo = MONTHS.findIndex(x => x.startsWith(b)), d = new Date(now.getFullYear(), mo, a); if (d < at(-1)) d.setFullYear(d.getFullYear() + 1); if (d.getMonth() === mo) return nice(d); }
  if ((m = s.match(/\b(next |this |by |on |coming )?(sun|mon|tues|wednes|thurs|fri|satur)day\b/))) { const w = DAYS.findIndex(x => x.startsWith(m[2])), g = (w - now.getDay() + 7) % 7 || 7; return nice(at(g)); }
  if (/next week|arko hapta|agle hafte|अर्को हप्ता|अगले हफ्ते/.test(s)) return 'Next week'; if (/this week|yo hapta|is hafte|यो हप्ता|इस हफ्ते/.test(s)) return 'This week';
  if (/next month|arko mahina|agle mahine|अर्को महिना|अगले महीने|\blater\b/.test(s)) return 'Next month or later'; if (/this month|yo mahina|is mahine|यो महिना|इस महीने/.test(s)) return 'This month';
  return '';
}
const NOTNAME = /^(looking|from|a|an|the|planning|interested|not|here|opening|getting|going|in|just|trying|so|very|ready|sure|the|my|ek|euta|ma)$/i;
function nameIn(t) { const m = t.match(/(?:\bmy name is|\bmyself|\bname is|\bname:|\bmero naam|\bmera naam|मेरो नाम|मेरा नाम)\s+([\p{L}\p{M}.'-]+(?:\s+[\p{Lu}][\p{L}\p{M}.'-]*)?)/iu) || t.match(/\b(?:[Ii] am|[Ii]'m|[Tt]his is)\s+(\p{Lu}[\p{L}'-]+(?:\s+\p{Lu}[\p{L}'-]+)?)/u); if (!m || NOTNAME.test(m[1])) return ''; return m[1].replace(/\s+(ho|hai|हो|है|and|from|here)$/i, '').trim().replace(/^\p{Ll}|\s\p{Ll}/gu, c => c.toUpperCase()); }
/* clear enough to act on? a couple of real words, in any script */
const clearIdea = t => { const w = t.trim().split(/\s+/).filter(x => /[^\x00-\x7f]{2,}/.test(x) || (/[aeiouy]/i.test(x) && x.length > 1 && !/(.)\1\1/.test(x))); return w.length > 1 && w.join('').length > 7; };
/* "can you make a website for my homestay?" is a request even with a question mark */
const wants = t => { const s = tidy(t); return !!kindIn(t) && clearIdea(t) && (/\b(need|want|looking for|require|would like|make me|make us|for my|for our|about my|about our|chahiyo|chahincha|chahiye|banaunu|banaidinu|banwan|garnu cha|karwan|i have)\b|चाहियो|चाहिन्छ|चाहिए|बनाउनु|बनवान|करानी|गर्नु छ|गर्न चाहन्छु|करना चाहत/.test(s) || !isQ(t)); };

/* ---------- the chat ---------- */
const ORDER = ['kind', 'type', 'idea', 'when', 'budget', 'name'];
let d, step, asked, past, lang = 'en', fixed = false, edit = '', trail = [], run = 0;
const tr = k => (T[k][lang] || T[k].en), lab = id => { if (B[id]) return B[id][lang] || B[id].en; const p = PICK[id]; return p && (lang === 'ne' || lang === 'hi') ? p[lang === 'ne' ? 0 : 1] : id; };
const calm = () => HS.calm, down = () => log.scrollTo({ top: log.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
const put = e => { log.append(e); down(); return e; }, clear = () => log.querySelectorAll('.ch').forEach(e => e.remove());
const store = () => HS.keep('chat', { d, step, lang, fixed, asked: [...asked], past: past.slice(-40), at: Date.now() });
function bar() { const n = ORDER.filter(k => d[k]).length, on = n > 0 && !d.question; meter.hidden = !on; meter.firstChild.style.transform = `scaleX(${(step === 'done' ? 6 : n) / 6})`; meter.setAttribute('aria-valuenow', n); }
const chips = list => { const c = el('div', 'ch'); for (const id of list) { const b = el('button', '', lab(id)); b.type = 'button'; b.dataset.id = id; b.onclick = () => press(id); c.append(b); } return put(c); };
const me = t => { clear(); put(el('p', 'me', t)); past.push([1, t]); if (HS.tick) HS.tick(); };
/* say something after a short beat, then show the choices */
function say(text, list, then) {
  const id = ++run, w = put(el('p', 'wait')); w.append(el('i'), el('i'), el('i')); w.setAttribute('aria-hidden', 'true');
  setTimeout(() => { w.remove(); if (id !== run) return; put(el('p', '', text)); past.push([0, text]); if (then) then(); if (list && list.length) chips(list); store(); }, calm() ? 0 : Math.min(900, 260 + text.length * 5));
}
const opts = () => step === 'kind' ? Object.keys(kinds) : step === 'type' ? kinds[d.kind].types : step === 'when' ? ['This week', 'This month', 'Next month or later', LOOKING] : step === 'budget' ? [UNSURE] : [];
const HINT = { idea: 'Type your idea', budget: '₹ and an amount', name: 'Your name' };
function ask(prefix) {
  if (edit) { edit = ''; return finish(); }
  step = ORDER.find(k => !d[k]); if (!step || d.when === LOOKING) return finish(); bar(); inp.placeholder = HINT[step] || 'Type a reply';
  say((prefix ? prefix + ' ' : '') + tr(step), [...opts(), ...(trail.length ? ['undo'] : [])]);
}
const set = (k, v) => { trail.push([k, d[k], d.type]); d[k] = v; if (k === 'kind' && d.type && !kinds[v].types.includes(d.type)) d.type = ''; };
const message = () => `Hi ${contact.name}! New request from the Hilly Studios website\n\n*${d.question ? 'A question for you' : d.kind + ': ' + d.type}*\n${d.question ? d.question + '\n' : ''}` + [['Idea', d.question ? '' : d.idea], ['Needed', d.when], ['Budget', d.budget === UNSURE ? '' : d.budget], ['Name', d.name], ['Question', d.also], ...HS.bag, ['Also asked about', [...asked].join(', ')], ['Reply in', NAMES[lang]]].filter(r => r[1]).map(r => r.join(': ')).join('\n');
function card() {
  const c = el('div', 'sumc'), rows = d.question ? [['Question', d.question], ['Name', d.name, 'name']] : [['Service', d.kind, 'kind'], ['Kind', d.type, 'type'], ['Idea', d.idea, 'idea'], ['Needed', d.when, 'when'], ['Budget', d.budget, 'budget'], ['Name', d.name, 'name'], ...(d.also ? [['Question', d.also]] : []), ...[...HS.bag].map(([k, v]) => [k, v])];
  const l = el('dl'); rows.forEach(([a, b, k]) => { const r = el('div'), dd = el('dd', '', b); r.append(el('dt', '', a), dd); if (k && !d.question) { const e = el('button', 'ed', 'Edit'); e.type = 'button'; e.setAttribute('aria-label', 'Edit ' + a.toLowerCase()); e.onclick = () => { clear(); edit = step = k; inp.placeholder = HINT[k] || 'Type a reply'; say(tr(k), opts()); inp.focus(); }; r.append(e); } l.append(r); });
  const s = el('details'), pre = el('pre', '', message().replace(/\*/g, '')); s.append(el('summary', '', 'See the exact message'), pre);
  const a = el('a', 'btn', `Send to ${contact.name}`); a.id = 'q-send'; a.target = '_blank'; a.rel = 'noopener'; a.href = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message())}`; a.onclick = () => { put(el('p', '', tr('wa'))); dispatchEvent(new Event('hs-sent')); };
  log.querySelectorAll('.sumc').forEach(e => e.remove()); c.append(l, s, a); put(c);
}
function finish() {
  step = 'done'; bar(); inp.placeholder = 'Ask anything else';
  if (d.when === LOOKING) return say(tr('look'), ['work', 'go']);
  say(tr('done'), 0, () => { card(); chips(d.question ? ['again'] : ['form', 'again']); });
}
const go = id => { box.close(); $(id).scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); };
const fresh = () => { d = { kind: '' }; asked = new Set(); trail = []; edit = ''; step = null; };

/* a button was pressed */
function press(id) {
  if (id === 'work') return go('work'); if (id === 'form') { box.close(); return HS.toForm(d); }
  me(lab(id));
  if (id === 'again') return begin(); if (id === 'start') return ask(); if (id === 'go') { d.when = ''; return ask(); }
  if (id === 'carry') return step === 'done' ? finish() : ask();
  if (id === 'undo') { const u = trail.pop(); if (u) { d[u[0]] = u[1]; if (u[0] === 'kind') d.type = u[2] || ''; } return ask(tr('undo')); }
  if (id === 'pass' && ORDER.includes(step)) { d.also = [d.also, d.pending].filter(Boolean).join('\n'); return ask(tr('added')); }
  if (id === 'pass') { d.question = [d.question, d.pending].filter(Boolean).join('\n'); step = 'pass'; inp.placeholder = 'Your name'; return d.name ? finish() : say(tr('who')); }
  if (id === 'ready') return say(tr('ready'), 0, () => { const c = el('div', 'ch'); READY.forEach(m => { const t = m[lang] || m.en, b = el('button', '', t); b.type = 'button'; b.onclick = () => read(t); c.append(b); }); put(c); });
  if (B[id]) return answer(ANSWERS.find(a => a.id === id));
  if (opts().includes(id)) { set(step, id); return ask(); }
}
function answer(h) { if (h.name) asked.add(h.name); const t = h.a[lang] || h.a.en; if (ORDER.includes(step)) { say(t); return setTimeout(() => ask(tr('back')), calm() ? 0 : Math.min(2600, 900 + t.length * 9)); } say(t, h.next); }

/* the visitor typed something */
function read(t) {
  t = t.trim().slice(0, 400); if (!t) return; me(t); sug.replaceChildren(); const s = tidy(t), q = isQ(t);
  if (!fixed) { const g = tongue(t); if (g && g !== lang) { lang = g; pickLang(); } }
  if (/^(start again|restart|reset|clear)$/.test(s)) return begin(); if (/^(undo|go back|back)$/.test(s)) return trail.length ? press2('undo') : ask();
  if (step === 'pass') { d.name = nameIn(t) || t; return finish(); }
  const free = ['idea', 'budget', 'name'].includes(step), choice = opts().find(o => tidy(o) === s || tidy(lab(o)) === s || (o.length > 6 && near(tidy(o), s, 2))); if (choice) { set(step, choice); return ask(); }
  if (step === 'name' && !q) { set('name', nameIn(t) || t); return ask(); }
  if (step === 'budget' && !q) { set('budget', /not sure|dont know|no idea|thaha chaina|pata nahi|थाहा छैन|पता नहीं/.test(s) ? UNSURE : money(t, true) || t); return ask(); }
  /* pick every detail out of the message */
  const asks = q && !wants(t), got = []; if (step === 'done' && wants(t)) fresh();
  const hit = find(t); let first = false;
  if (!asks) {
    const k = kindIn(t); if (k && (step === 'kind' || (!d.kind && wants(t)))) { set('kind', k); got.push(lab(k)); first = true; }
    if (d.kind && !d.type) { const y = typeIn(t, d.kind); if (y && (first || step === 'type')) { set('type', y); got.push(lab(y)); } }
    if (!d.idea && (first || step === 'idea' || (!step && !hit && clearIdea(t)))) { const all = ((d.draft || '') + ' ' + t).trim(); if (clearIdea(all)) { set('idea', all.replace(/^(hi|hello|hey|namaste|नमस्ते)[\s,!.]+/i, '')); if (step === 'idea') first = true; } else if (step === 'idea') { d.draft = all; return say(tr('more')); } }
    else if (step === 'idea' && d.idea && edit === 'idea') { set('idea', t); }
    if (first || step === 'when' || ORDER.includes(step)) { const w = day(t); if (w && (!d.when || step === 'when')) { set('when', w); got.push(lab(w)); } const m = money(t); if (m && !d.budget) { set('budget', m); got.push(m); } const n = nameIn(t); if (n && !d.name) { set('name', n); got.push(n); } }
  }
  if (step === 'when' && !q && !got.length) { set('when', t); return ask(); }
  if (step === 'type' && !q && !got.length && !hit) { set('type', t); return ask(); }
  if (got.length || first) { /* an answer can come along with the details: "a website for my cafe, what does it cost?" */
    const extra = /\?/.test(t) && hit && !['services', 'promo', 'work', 'effects'].includes(hit.id) ? hit : null, stop = lang === 'ne' || lang === 'hi' ? '।' : '.', ack = tr('got') + (got.length ? ': ' + got.join(', ') : '') + stop; if (extra) { asked.add(extra.name); say(ack + ' ' + (extra.a[lang] || extra.a.en)); return setTimeout(() => ask(), calm() ? 0 : 2400); } return ask(ack); }
  if (/^(hi+|hey+|hello|helo|namaste|namaskar|yo|नमस्ते|नमस्कार|sup|good (morning|evening|afternoon))\b/.test(s) && s.split(' ').length < 4) return say(tr('hello'), ['start', 'price', 'how']);
  if (/thank|thanx|\bthx\b|dhanyabad|dhanyavad|shukriya|धन्यवाद|शुक्रिया/.test(s)) return say(tr('welcome'), step === 'done' ? ['again'] : ['start']);
  if (hit && (q || !free)) return answer(hit);
  if (q) { d.pending = t; return say(tr('pass'), ['pass', ORDER.includes(step) ? 'carry' : 'start']); }
  if (step === 'kind') return ask();
  if (clearIdea(t) && !d.idea) { set('idea', t); return ask(tr('got') + '.'); }
  say(tr('huh'), ['start', 'price', 'time']);
}
const press2 = id => { const u = trail.pop(); if (u) { d[u[0]] = u[1]; if (u[0] === 'kind') d.type = u[2] || ''; } ask(tr(id)); };

function begin(kind) {
  log.replaceChildren(); fresh(); past = []; if (kinds[kind]) d.kind = kind; inp.placeholder = 'Ask a question'; inp.value = ''; HS.keep('chat'); bar();
  say(tr('hi'), ['start', 'price', 'time', 'how', 'ready']);
}
/* a chat from the last week comes back */
function resume() {
  const o = HS.saved('chat'); if (!o || !o.d || !o.past || Date.now() - o.at > 6048e5 || !o.past.some(p => p[0])) return false;
  ({ d, step, lang, fixed } = o); asked = new Set(o.asked); past = o.past; trail = []; past.forEach(([m, t]) => log.append(el('p', m ? 'me' : '', t))); pickLang(); bar(); down();
  say(tr('again'), step ? ['carry', 'again'] : ['start', 'again']); return true;
}

/* ---------- parts of the window ---------- */
const meter = el('div', 'meter'); meter.append(el('i')); meter.hidden = true; for (const [k, v] of [['role', 'progressbar'], ['aria-label', 'Request progress'], ['aria-valuemin', 0], ['aria-valuemax', 6]]) meter.setAttribute(k, v); box.querySelector('.bar').after(meter);
const sug = el('div', 'sug'); sug.setAttribute('aria-label', 'Suggested questions'); form.before(sug);
const sel = el('select', 'lsel'); sel.id = 'q-l'; sel.setAttribute('aria-label', 'Chat language'); for (const [v, t] of [['en', 'English'], ['ne', 'नेपाली'], ['hi', 'हिन्दी']]) { const o = el('option', '', t); o.value = v; sel.append(o); } $('q-x').before(sel);
const pickLang = () => { sel.value = lang.slice(0, 2); };
sel.addEventListener('change', () => { lang = sel.value; fixed = true; clear(); store(); if (!step && !d.kind) begin(); else if (step === 'done') finish(); else ask(); });
/* questions that match what is being typed */
const BANK = ANSWERS.filter(a => B[a.id]).map(a => a.id).concat('start', 'ready');
const MOREQ = five(['Can I ask for changes?', 'Do I see it before you make it?', 'Who have you worked with?', 'What language can the voice be in?', 'What should I have ready?', 'Can my website have effects like this?', 'How do I pay?', 'What is paid promotion?'], [], [], [], []);
inp.addEventListener('input', () => { const s = tidy(inp.value); sug.replaceChildren(); if (s.length < 2 || ['idea', 'name', 'budget', 'pass'].includes(step)) return; const w = s.split(' '), all = [...BANK.map(lab), ...(MOREQ[lang] || [])]; all.map(t => [t, w.filter(x => x.length > 1 && tidy(t).split(' ').some(y => y.startsWith(x))).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([t]) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { inp.value = ''; const id = BANK.find(i => lab(i) === t); sug.replaceChildren(); id ? press(id) : read(t); }; sug.append(b); }); });
form.addEventListener('submit', e => { e.preventDefault(); const t = inp.value; inp.value = ''; read(t); });
$('q-x').addEventListener('click', () => box.close()); box.addEventListener('click', e => { if (e.target === box) box.close(); });
if (window.visualViewport) { const f = () => box.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }
addEventListener('hs-bag', () => { if (d && step === 'done' && d.when !== LOOKING && log.querySelector('.sumc')) card(); });
window.openAssistant = (kind, anew, text) => {
  if (!d) { const l = document.documentElement.lang; if (l === 'ne' || l === 'hi') { lang = l; pickLang(); } if (anew || kind || !resume()) begin(kind); } else if (anew || (kind && kind !== d.kind)) begin(kind);
  if (!box.open) box.showModal(); down(); if (text) read(text);
};
window.ENGINE = { find: t => (find(t) || {}).id, day, money, nameIn, kindIn, typeIn, tongue, wants, message, state: () => ({ d, step, lang }) };
})();
