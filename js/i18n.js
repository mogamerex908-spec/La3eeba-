// La3eeba Tournaments – English / Arabic text.
// Every English sentence on the site is a key here. Arabic uses Western digits so numbers read the same in both languages.
const KEY = "la3eeba-lang";

const AR = {
  // header, footer, general
  "La3eeba Tournaments": "بطولات لعيبة",
  "Menu": "القائمة",
  "Loading…": "جارٍ التحميل…",
  "Website by": "الموقع من تطوير",
  "Tournament": "البطولة",
  "Players": "اللاعبون",
  "How it works": "طريقة المشاركة",
  "My team": "فريقي",
  "My card": "بطاقتي",
  "Make my card": "اصنع بطاقتي",
  "Admin": "الإدارة",
  "Log out": "تسجيل الخروج",
  "Log in": "تسجيل الدخول",
  "Sign up": "إنشاء حساب",
  "The site could not start": "تعذّر تشغيل الموقع",
  "Preview mode: sample teams, and anything you add is saved only in this browser.": "وضع المعاينة: الفرق المعروضة أمثلة، وأي شيء تضيفه يُحفظ في هذا المتصفح فقط.",
  "Reset preview": "إعادة ضبط المعاينة",
  "Preview data reset": "تمت إعادة ضبط بيانات المعاينة",
  "Page not found": "الصفحة غير موجودة",
  "Go to the home page": "الذهاب إلى الصفحة الرئيسية",
  "Something went wrong": "حدث خطأ",
  "Something went wrong.": "حدث خطأ.",
  "teams confirmed": "فرق مؤكدة",
  "Captain": "الكابتن",
  "Confirmed": "مؤكد",
  "Payment being checked": "جارٍ مراجعة الدفع",
  "Not submitted": "لم يُرسل بعد",
  "Log in first": "سجّل الدخول أولًا",
  "You need an account to make your player card.": "تحتاج إلى حساب لتصنع بطاقة اللاعب الخاصة بك.",
  "You need an account to register a team.": "تحتاج إلى حساب لتسجّل فريقًا.",
  "You need an account to open the admin page.": "تحتاج إلى حساب لتفتح صفحة الإدارة.",
  "Date to be announced": "سيُعلن الموعد لاحقًا",
  "Venue to be announced": "سيُعلن المكان لاحقًا",
  "La3eeba Cup – Season 1": "كأس لعيبة – الموسم الأول",
  "Copy": "نسخ",
  "Copied": "تم النسخ",
  "Verify your email first": "أكّد بريدك الإلكتروني أولًا",
  "We sent a verification link to {email}. Open it, then come back and press Check again.": "أرسلنا رابط تأكيد إلى {email}. افتحه، ثم ارجع هنا واضغط «تحقّق مرة أخرى».",
  "Check again": "تحقّق مرة أخرى",
  "Send the link again": "أرسل الرابط مرة أخرى",
  "Link sent. Check your inbox and spam folder.": "تم إرسال الرابط. راجع البريد الوارد ومجلد الرسائل غير المرغوب فيها.",
  "Please wait a minute, then try again.": "انتظر دقيقة، ثم حاول مرة أخرى.",
  "Choose a photo": "اختر صورة",
  "No photo chosen": "لم تُختر صورة بعد",

  // home
  "Your name": "اسمك",
  "Create your player card": "اصنع بطاقة اللاعب",
  "See the teams": "شاهد الفرق",
  "Open my team": "افتح فريقي",
  "Register your team": "سجّل فريقك",
  "32 teams. Five players each. {prize} for the champions.": "32 فريقًا، في كل فريق 5 لاعبين. الجائزة الكبرى {prize} للأبطال.",
  "Spots left: {n}": "الأماكن المتبقية: {n}",
  "Prize money": "الجوائز",
  "Entry is {fee} per team, paid with InstaPay.": "رسوم الاشتراك {fee} لكل فريق، وتُدفع عبر إنستاباي.",
  "1st place": "المركز الأول",
  "2nd place": "المركز الثاني",
  "3rd place": "المركز الثالث",
  "Entry back": "استرداد الرسوم",
  "How to join": "طريقة الاشتراك",
  "Make an account with your email.": "أنشئ حسابًا ببريدك الإلكتروني.",
  "Make your card": "اصنع بطاقتك",
  "Add your photo, position and skills. Your card levels up as you play.": "أضف صورتك ومركزك ومهاراتك. يرتفع مستوى بطاقتك كلما لعبت.",
  "Build your team": "كوّن فريقك",
  "The captain adds 5 players with names, photos and skills.": "يضيف الكابتن 5 لاعبين بأسمائهم وصورهم ومهاراتهم.",
  "Pay {fee}": "ادفع {fee}",
  "Pay with InstaPay and send the reference number.": "ادفع عبر إنستاباي وأرسل الرقم المرجعي.",
  "Get confirmed": "تأكيد الفريق",
  "The organizer checks the payment and your team goes on the tournament page.": "يراجع المنظم الدفع، ثم يظهر فريقك في صفحة البطولة.",
  "Confirmed teams": "الفرق المؤكدة",
  "See all": "عرض الكل",

  // tournament
  "The tournament is full.": "اكتمل عدد الفرق في البطولة.",
  "Teams waiting for the payment check: {n}.": "فرق تنتظر مراجعة الدفع: {n}.",
  "Entry {fee} per team": "الاشتراك {fee} لكل فريق",
  "Final standings": "الترتيب النهائي",
  "Champions": "الأبطال",
  "Sorted by team rating. Tap a team to see its lineup.": "مرتبة حسب تقييم الفريق. اضغط على أي فريق لترى تشكيلته.",
  "No team is confirmed yet. Be the first.": "لم يتأكد أي فريق بعد. كن الأول.",
  "Results": "النتائج",

  // team page
  "Team not found": "الفريق غير موجود",
  "Back to the tournament": "العودة إلى البطولة",
  "Team rating": "تقييم الفريق",
  "Lineup": "التشكيلة",
  "Player": "اللاعب",
  "Position": "المركز",
  "No.": "الرقم",
  "Rating": "التقييم",
  "Goals": "الأهداف",
  "Level": "المستوى",
  "Players linked to an account show their level. Their cards grow with every tournament, win and goal.": "يظهر مستوى اللاعبين المرتبطين بحساب، وتتطور بطاقاتهم مع كل بطولة وكل فوز وكل هدف.",
  "Back to all teams": "العودة إلى كل الفرق",

  // player page
  "Player not found": "اللاعب غير موجود",
  "See all players": "شاهد كل اللاعبين",
  "Egypt": "مصر",
  "Strong foot": "القدم القوية",
  "Right": "اليمنى",
  "Left": "اليسرى",
  "Both": "الاثنتان",
  "Level {n}": "المستوى {n}",
  "{xp} XP to level {n}": "يتبقى {xp} XP للوصول إلى المستوى {n}",
  "Each level adds +1 to every skill.": "كل مستوى يزيد كل مهارة بمقدار 1.",
  "How levels work": "كيف تعمل المستويات",
  "Tournaments": "البطولات",
  "Matches won": "الانتصارات",
  "Titles": "الألقاب",

  // players
  "Every player with an account, best rating first.": "كل اللاعبين الذين لديهم حساب، الأعلى تقييمًا أولًا.",
  "Top scorers": "الهدافون",
  "No players yet.": "لا يوجد لاعبون بعد.",

  // rules
  "The tournament": "البطولة",
  "{teams} teams of {players} players. Each team pays {fee} to join. First place wins {first}, second place wins {second}, and third place gets the {third} entry fee back.": "{teams} فريقًا، في كل فريق {players} لاعبين. يدفع كل فريق {fee} للاشتراك. يفوز صاحب المركز الأول بـ {first}، وصاحب المركز الثاني بـ {second}، ويسترد صاحب المركز الثالث رسوم الاشتراك ({third}).",
  "A team appears on the tournament page once all {players} players are added and the organizer has checked the InstaPay payment. When {teams} teams are confirmed, the tournament is full. Once a team is confirmed, its lineup is locked; ask the organizer for changes.": "يظهر الفريق في صفحة البطولة بعد إضافة جميع اللاعبين ({players}) ومراجعة المنظم لدفعة إنستاباي. عندما يتأكد {teams} فريقًا يكتمل عدد الفرق. وبعد تأكيد الفريق تُقفل تشكيلته، ولأي تغيير تواصل مع المنظم.",
  "Your player card": "بطاقة اللاعب الخاصة بك",
  "You choose your starting skills. Each skill is from {min} to {max}, and all six together can be up to {budget} points. Your rating comes from the skills that matter most for your position.": "أنت تختار مهاراتك في البداية. كل مهارة من {min} إلى {max}، ومجموع المهارات الست معًا حتى {budget} نقطة. ويُحسب تقييمك من أهم المهارات لمركزك.",
  "You get": "تحصل على",
  "Each tournament you play": "كل بطولة تلعبها",
  "Each match you win": "كل مباراة تفوز بها",
  "Each goal you score": "كل هدف تسجله",
  "Winning a tournament": "الفوز ببطولة",
  "Every 150 XP is a new level, and each level adds +1 to all six skills (up to 99).": "كل 150 XP تعني مستوى جديدًا، وكل مستوى يزيد المهارات الست كلها بمقدار 1 (بحد أقصى 99).",
  "Card colours": "ألوان البطاقات",
  "Bronze": "برونزية",
  "Silver": "فضية",
  "Gold": "ذهبية",
  "Pharaoh": "فرعونية",
  "Bronze is under 65, Silver is 65 to 74, Gold is 75 to 84, and Pharaoh is 85 or more.": "البرونزية أقل من 65، والفضية من 65 إلى 74، والذهبية من 75 إلى 84، والفرعونية من 85 فأكثر.",
  "Make your goals count": "اجعل أهدافك تُحسب لك",
  "Your card has a player code. Give it to your team captain. When they add you with that code, your goals and wins in this tournament go onto your card.": "لبطاقتك كود لاعب. أعطه لكابتن فريقك. عندما يضيفك بهذا الكود، تُضاف أهدافك وانتصاراتك في هذه البطولة إلى بطاقتك.",

  // sign up / log in
  "Make your account, then build your player card.": "أنشئ حسابك، ثم اصنع بطاقة اللاعب.",
  "Email": "البريد الإلكتروني",
  "Password": "كلمة المرور",
  "Password again": "أعد كتابة كلمة المرور",
  "Create account": "إنشاء الحساب",
  "Already have an account?": "لديك حساب بالفعل؟",
  "Please type a real email address.": "اكتب بريدًا إلكترونيًا صحيحًا من فضلك.",
  "Please use a password with at least 6 characters.": "استخدم كلمة مرور من 6 أحرف على الأقل من فضلك.",
  "The two passwords are not the same.": "كلمتا المرور غير متطابقتين.",
  "Welcome! Now build your player card.": "أهلًا بك! اصنع الآن بطاقة اللاعب.",
  "Forgot password?": "نسيت كلمة المرور؟",
  "New here?": "جديد هنا؟",
  "Type your email first, then press Forgot password.": "اكتب بريدك الإلكتروني أولًا، ثم اضغط «نسيت كلمة المرور؟».",
  "We sent you an email to reset your password.": "أرسلنا إليك رسالة لإعادة تعيين كلمة المرور.",
  "This email already has an account. Try logging in.": "هذا البريد الإلكتروني له حساب بالفعل. جرّب تسجيل الدخول.",
  "Wrong email or password.": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "That email address doesn't look right.": "يبدو أن البريد الإلكتروني غير صحيح.",
  "Too many tries. Please wait a minute and try again.": "محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى.",
  "Password reset works once the site is connected to Firebase.": "إعادة تعيين كلمة المرور تعمل بعد ربط الموقع بـ Firebase.",

  // photos
  "Please choose a photo file.": "اختر ملف صورة من فضلك.",
  "That photo could not be opened. Try a JPG or PNG.": "تعذّر فتح هذه الصورة. جرّب صورة JPG أو PNG.",
  "Example photo.": "مثال للصورة.",
  "Face and shoulders, looking at the camera, in good light, with a plain wall behind you. It is cut to a square.": "وجهك وكتفاك وأنت تنظر إلى الكاميرا، في إضاءة جيدة، وخلفك حائط بلون واحد. تُقص الصورة على شكل مربع.",
  "Face and shoulders, looking at the camera, plain wall behind.": "الوجه والكتفان مع النظر إلى الكاميرا، والخلفية حائط بلون واحد.",

  // skills
  "Points left: {n}": "النقاط المتبقية: {n}",
  "All six skills share {n} points. Lower one skill to raise another.": "المهارات الست تتقاسم {n} نقطة. اخفض مهارة لترفع أخرى.",
  "Pace": "السرعة",
  "Shooting": "التسديد",
  "Passing": "التمرير",
  "Dribbling": "المراوغة",
  "Defending": "الدفاع",
  "Physical": "القوة البدنية",
  "Diving": "الارتماء",
  "Handling": "الإمساك بالكرة",
  "Kicking": "ركل الكرة",
  "Reflexes": "رد الفعل",
  "Speed": "السرعة",
  "Positioning": "التمركز",
  "Goalkeeper": "حارس مرمى",
  "Defender": "مدافع",
  "Midfielder": "لاعب وسط",
  "Left wing": "جناح أيسر",
  "Right wing": "جناح أيمن",
  "Striker": "مهاجم",
  "Lv {n}": "مستوى {n}",
  "{name}, rating {n}": "{name}، التقييم {n}",

  // my card
  "My player card": "بطاقتي",
  "Make your player card": "اصنع بطاقة اللاعب",
  "Player code": "كود اللاعب",
  "Give this to your captain.": "أعطه لكابتن فريقك.",
  "Full name": "الاسم الكامل",
  "Name on card": "الاسم على البطاقة",
  "Short name": "اسم قصير",
  "Shirt number": "رقم القميص",
  "Country": "الدولة",
  "Face photo": "صورة الوجه",
  "Your skills": "مهاراتك",
  "Save my card": "احفظ بطاقتي",
  "View public card": "اعرض بطاقتي كما يراها الجميع",
  "Please type your full name.": "اكتب اسمك الكامل من فضلك.",
  "Your card is ready!": "بطاقتك جاهزة!",
  "Card saved": "تم حفظ البطاقة",

  // my team
  "Your team is confirmed. See you on the pitch! The lineup is locked now; ask the organizer if you need a change.": "تم تأكيد فريقك. نراكم في الملعب! التشكيلة مقفلة الآن، ولأي تغيير تواصل مع المنظم.",
  "See our team page": "شاهد صفحة فريقنا",
  "You are the captain. Add your {n} players, then pay the entry fee.": "أنت الكابتن. أضف لاعبيك ({n})، ثم ادفع رسوم الاشتراك.",
  "All {n} places are taken. You can still save your team.": "كل الأماكن ({n}) محجوزة. ما زال بإمكانك حفظ فريقك.",
  "Team name": "اسم الفريق",
  "Team colour": "لون الفريق",
  "Tip: if a player has an account, type their player code and press Use code. Then their goals and wins go onto their own card.": "نصيحة: إذا كان لدى اللاعب حساب، اكتب كود اللاعب الخاص به واضغط «استخدم الكود». بعدها تُضاف أهدافه وانتصاراته إلى بطاقته.",
  "Save team": "احفظ الفريق",
  "Delete team": "احذف الفريق",
  "Delete this team for good?": "هل تريد حذف هذا الفريق نهائيًا؟",
  "Yes, delete": "نعم، احذف",
  "Keep it": "لا، احتفظ به",
  "Pay the entry fee": "ادفع رسوم الاشتراك",
  "One payment per team, by InstaPay.": "دفعة واحدة لكل فريق عبر إنستاباي.",
  "Thanks! We got your payment details.": "شكرًا! وصلتنا بيانات الدفع.",
  "The organizer is checking them. Your team shows on the tournament page once confirmed.": "يراجعها المنظم الآن، وسيظهر فريقك في صفحة البطولة بعد التأكيد.",
  "InstaPay reference": "الرقم المرجعي لإنستاباي",
  "Save your team with all {n} players.": "احفظ فريقك بكل لاعبيه ({n}).",
  "Pay {fee} with InstaPay": "ادفع {fee} عبر إنستاباي",
  "Or send it in the InstaPay app to": "أو حوّل المبلغ من تطبيق إنستاباي إلى",
  "Pay with InstaPay": "ادفع عبر إنستاباي",
  "The InstaPay link will be added soon.": "سيُضاف رابط إنستاباي قريبًا.",
  "Send us the reference number from your InstaPay receipt.": "أرسل لنا الرقم المرجعي من إيصال إنستاباي.",
  "InstaPay reference number": "الرقم المرجعي لإنستاباي",
  "Your phone number (only the organizer sees it)": "رقم موبايلك (يراه المنظم فقط)",
  "Receipt screenshot (optional, only the organizer sees it)": "صورة الإيصال (اختياري، يراها المنظم فقط)",
  "Update payment details": "حدّث بيانات الدفع",
  "Send payment details": "أرسل بيانات الدفع",
  "Player {n}": "اللاعب {n}",
  "Linked to the account of {name}. Their card levels up with this team.": "مرتبط بحساب {name}. يرتفع مستوى بطاقته مع هذا الفريق.",
  "Shirt number for this team": "رقم القميص في هذا الفريق",
  "Unlink and type details": "إلغاء الربط وكتابة البيانات",
  "Use code": "استخدم الكود",
  "Name": "الاسم",
  "A player code has 6 letters and numbers.": "كود اللاعب يتكون من 6 حروف وأرقام.",
  "No player has the code {code}.": "لا يوجد لاعب بالكود {code}.",
  "{name} is already in your lineup.": "{name} موجود بالفعل في تشكيلتك.",
  "{name} is already in another team ({team}).": "{name} موجود بالفعل في فريق آخر ({team}).",
  "{name} added": "تمت إضافة {name}",
  "Please give your team a name.": "اكتب اسمًا لفريقك من فضلك.",
  "Team saved. Now pay the entry fee below.": "تم حفظ الفريق. ادفع الآن رسوم الاشتراك بالأسفل.",
  "Team saved. Add all players before paying.": "تم حفظ الفريق. أضف كل اللاعبين قبل الدفع.",
  "Please add all {n} players first.": "أضف كل اللاعبين ({n}) أولًا من فضلك.",
  "Please type the reference number from your InstaPay receipt.": "اكتب الرقم المرجعي من إيصال إنستاباي من فضلك.",
  "Please type a phone number the organizer can call.": "اكتب رقم موبايل يستطيع المنظم الاتصال به من فضلك.",
  "Payment details sent. The organizer will check them.": "تم إرسال بيانات الدفع، وسيراجعها المنظم.",
  "Team deleted": "تم حذف الفريق",
  "This team is confirmed and locked. Ask the organizer to make changes.": "هذا الفريق مؤكد ومقفل. اطلب من المنظم إجراء التغييرات.",
  "Only the organizer can confirm a team.": "المنظم وحده يستطيع تأكيد الفريق.",

  // admin
  "Admins only": "للمسؤولين فقط",
  "This page is for the organizer.": "هذه الصفحة خاصة بالمنظم.",
  "Choose a team": "اختر فريقًا",
  "Confirmed teams: {n} of {max}. Waiting for a payment check: {p}.": "الفرق المؤكدة: {n} من {max}. في انتظار مراجعة الدفع: {p}.",
  "In preview mode everyone can open this page. On the live site only the admin emails in config.js can.": "في وضع المعاينة يستطيع الجميع فتح هذه الصفحة. أما في الموقع الحقيقي فلا يفتحها إلا أصحاب البريد الإلكتروني المسجّلون كمسؤولين في config.js.",
  "Teams and payments": "الفرق والمدفوعات",
  "Team": "الفريق",
  "Status": "الحالة",
  "Phone": "الموبايل",
  "Actions": "الإجراءات",
  "Receipt": "الإيصال",
  "Confirm": "تأكيد",
  "Unlock": "فتح القفل",
  "Delete": "حذف",
  "No teams yet.": "لا توجد فرق بعد.",
  "Record a match": "تسجيل مباراة",
  "Round": "الدور",
  "Group stage, Quarter final, Final…": "دور المجموعات، ربع النهائي، النهائي…",
  "Team A": "الفريق الأول",
  "Team B": "الفريق الثاني",
  "Type each player's goals. The score is the total. The winning team's linked players get a win on their card.": "اكتب أهداف كل لاعب، والنتيجة هي المجموع. ويحصل لاعبو الفريق الفائز المرتبطون بحسابات على فوز في بطاقاتهم.",
  "Save match": "احفظ المباراة",
  "Saved: 1st {a}, 2nd {b}, 3rd {c}.": "تم الحفظ: الأول {a}، الثاني {b}، الثالث {c}.",
  "Saving adds one tournament to every linked player in a confirmed team, and a title to the champions. You can only do this once.": "عند الحفظ تُضاف بطولة واحدة لكل لاعب مرتبط بحساب في فريق مؤكد، ولقب للأبطال. يمكنك فعل ذلك مرة واحدة فقط.",
  "Save final standings": "احفظ الترتيب النهائي",
  "{name} confirmed": "تم تأكيد {name}",
  "Team unlocked": "تم فتح قفل الفريق",
  "Press again to delete": "اضغط مرة أخرى للحذف",
  "Choose two different teams.": "اختر فريقين مختلفين.",
  "Saved: {a} {sa} – {sb} {b}": "تم الحفظ: {a} {sa} – {sb} {b}",
  "Choose three different teams.": "اختر ثلاثة فرق مختلفة.",
  "Final standings saved": "تم حفظ الترتيب النهائي"
};

let lang = "en";
try { lang = localStorage.getItem(KEY) === "ar" ? "ar" : "en"; } catch { /* storage blocked */ }

export const getLang = () => lang;
export const hasKey = (s) => Object.prototype.hasOwnProperty.call(AR, s);

export function t(s, vars) {
  let out = s;
  if (lang === "ar") {
    if (hasKey(s)) out = AR[s];
    else if (typeof window !== "undefined") (window.__i18nMissing ||= new Set()).add(s);
  }
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return out;
}

export const money = (n) => `${Number(n).toLocaleString("en-US")} ${lang === "ar" ? "جنيه" : "EGP"}`;

export function applyDoc() {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  const b = document.getElementById("langBtn");
  if (b) {
    b.textContent = lang === "ar" ? "English" : "عربي";
    b.lang = lang === "ar" ? "en" : "ar";
    b.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
  }
  document.title = t("La3eeba Tournaments");
}

export function setLang(l) {
  lang = l === "ar" ? "ar" : "en";
  try { localStorage.setItem(KEY, lang); } catch { /* storage blocked */ }
  applyDoc();
}
