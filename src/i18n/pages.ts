import type { Lang } from "./config";

// Long-form text for the information pages. Draft policies: the shop owner should review them before launch.
export type InfoPage = { title: string; intro: string; sections: { h: string; p: string[] }[] };
type Key = "about" | "returns" | "terms" | "privacy";

const ar: Record<Key, InfoPage> = {
  about: {
    title: "من نحن",
    intro: "وردة محل ورد أونلاين في القاهرة. بننسّق كل بوكيه بإيدينا من ورد طبيعي بيوصلنا طازة، ونوصّله في نفس اليوم في القاهرة والجيزة.",
    sections: [
      { h: "اللي بنوعدك بيه", p: ["ورد طبيعي طازة، متنسّق بإيد مش جاهز من مخزن.", "صورة البوكيه بتوصلك قبل ما يخرج، عشان تشوف بالظبط اللي هيوصل.", "توصيل في نفس اليوم للطلبات اللي قبل ٤ العصر، في الميعاد اللي تختاره.", "من غير حساب ولا تسجيل: تطلب وتتابع طلبك برقمه وموبايلك."] },
      { h: "بوكيه على ذوقك", p: ["لو مش لاقي اللي في دماغك، تقدر تعمل بوكيهك بنفسك: تختار الورد وردة وردة، ولونه، وطريقة التغليف، والمنسق بيجمّعه بإيده."] },
    ],
  },
  returns: {
    title: "الاستبدال والاسترجاع",
    intro: "الورد منتج طبيعي بيدبل، فعشان كده سياسة الاستبدال بتاعتنا مختلفة شوية عن أي منتج تاني. دي الحالات اللي بنستبدل أو نرجّع فيها الفلوس.",
    sections: [
      { h: "لو البوكيه وصل تالف أو مختلف", p: ["لو البوكيه وصل تالف، أو مختلف بشكل واضح عن اللي طلبته، ابعتلنا صورته على واتساب خلال ٦ ساعات من الاستلام مع رقم الطلب.", "بعد ما نراجع الصورة، بنبعت بوكيه بديل أو نرجّعلك الفلوس، حسب اللي تفضّله."] },
      { h: "إلغاء الطلب", p: ["تقدر تلغي الطلب وتسترد فلوسك كاملة طالما المنسق لسه مابدأش يجهّزه (يعني قبل حالة «المنسق بيجهّز البوكيه» في صفحة التتبّع).", "بعد ما التجهيز يبدأ مانقدرش نلغي الطلب، لأن الورد اتقص ومش هينفع يتباع تاني."] },
      { h: "تغيير العنوان أو الميعاد", p: ["ممكن تغيّر العنوان أو ميعاد التوصيل قبل ما الطلب يخرج للتوصيل. كلّمنا على واتساب برقم الطلب.", "لو العنوان الجديد في منطقة رسوم توصيلها أعلى، هنبلّغك بالفرق قبل ما نغيّر."] },
      { h: "لو المستلم مش موجود", p: ["المندوب بيتصل بالمستلم مرتين ويستنى ١٥ دقيقة. لو مقدرش يوصله، بنكلّمك ونتفق على ميعاد تاني أو عنوان تاني، وممكن يكون فيه رسوم توصيل إضافية."] },
      { h: "اختلاف بسيط في الورد", p: ["بعض الورد بيختلف لونه أو حجمه حسب الموسم. لو نوع معيّن مش متاح، المنسق بيستبدله بورد بنفس القيمة والطابع، وبتشوف ده في الصورة قبل التوصيل."] },
      { h: "رجوع الفلوس", p: ["بنرجّع الفلوس على نفس طريقة الدفع خلال ٧ أيام عمل من موافقتنا على الاسترداد."] },
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    intro: "باستخدامك لموقع وردة وطلبك منه، إنت موافق على الشروط دي.",
    sections: [
      { h: "الطلبات والأسعار", p: ["كل الأسعار بالجنيه المصري. رسوم التوصيل بتظهر في صفحة إتمام الطلب قبل ما تأكد.", "الطلب بيتأكد بعد ما الدفع يوصل (في الدفع بـ InstaPay) أو بعد ما نأكده معاك (في الدفع عند الاستلام).", "من حقنا نعتذر عن أي طلب، وفي الحالة دي بنرجّع أي مبلغ اتدفع بالكامل."] },
      { h: "التوصيل", p: ["بنوصّل في المناطق والمواعيد اللي في صفحة «التوصيل ومناطقه». الميعاد اللي بتختاره فترة زمنية مش ساعة محددة.", "إنت مسؤول إن بيانات المستلم ورقمه صح."] },
      { h: "رسالة الكارت", p: ["بنكتب رسالة الكارت زي ما إنت كاتبها. من حقنا نرفض أي رسالة فيها إساءة أو كلام مش لائق."] },
      { h: "المحتوى والصور", p: ["صور المنتجات للتوضيح؛ البوكيه الحقيقي بيكون قريب جداً منها مع اختلافات بسيطة لأن كل بوكيه متنسّق بإيد."] },
      { h: "تعديل الشروط", p: ["ممكن نحدّث الشروط دي من وقت للتاني، والنسخة الموجودة على الموقع وقت طلبك هي اللي بتتطبّق عليه."] },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    intro: "إحنا بنجمع أقل بيانات ممكنة عشان نوصّل طلبك، ومش بنبيعها لحد.",
    sections: [
      { h: "البيانات اللي بنجمعها", p: ["اسمك ورقم موبايلك، واسم المستلم ورقمه وعنوانه، ورسالة الكارت، وصورة التحويل لو دفعت بـ InstaPay."] },
      { h: "بنستخدمها في إيه", p: ["عشان نجهّز طلبك ونوصّله، ونبلّغك بحالته على واتساب، ونراجع الدفع.", "مش بنبعتلك رسايل تسويق إلا لو طلبت ده."] },
      { h: "مين بيشوفها", p: ["فريق وردة، ومندوب التوصيل بيشوف اسم المستلم ورقمه وعنوانه بس.", "البيانات محفوظة على خوادم Supabase، وصور التحويل في مكان خاص محدش بيشوفه غيرنا."] },
      { h: "على جهازك", p: ["الموقع بيحفظ السلة والمدينة اللي اخترتها والمنتجات اللي شفتها على جهازك بس، عشان يفتكرها. مابنستخدمش إعلانات أو أدوات تتبّع خارجية."] },
      { h: "مسح بياناتك", p: ["لو عايز نمسح بياناتك، كلّمنا من صفحة «تواصل معنا» برقم موبايلك، وهنمسحها خلال ٧ أيام إلا البيانات اللي القانون بيطلب نحتفظ بيها."] },
    ],
  },
};

const en: Record<Key, InfoPage> = {
  about: {
    title: "About us",
    intro: "Warda is an online flower shop in Cairo. We hand-tie every bouquet from fresh flowers and deliver it the same day across Cairo and Giza.",
    sections: [
      { h: "What we promise", p: ["Fresh flowers, arranged by hand, never pre-made.", "A photo of your bouquet before it leaves, so you see exactly what will arrive.", "Same-day delivery for orders placed before 4 pm, in the time window you choose.", "No account needed: order and track with your order number and phone."] },
      { h: "Made your way", p: ["Can't find what you have in mind? Build your own bouquet: choose every stem, its colour and the wrapping, and our florist ties it by hand."] },
    ],
  },
  returns: {
    title: "Replacements & refunds",
    intro: "Flowers are perishable, so our policy works a little differently from other products. These are the cases where we replace a bouquet or refund you.",
    sections: [
      { h: "Damaged or clearly different bouquet", p: ["If your bouquet arrives damaged or clearly different from what you ordered, send us a photo on WhatsApp within 6 hours of delivery with your order number.", "Once we've checked it, we'll send a replacement or refund you, whichever you prefer."] },
      { h: "Cancelling an order", p: ["You can cancel for a full refund until our florist starts preparing it (before “Florist is preparing it” on the tracking page).", "Once preparation has started we can't cancel, because the flowers have been cut."] },
      { h: "Changing the address or time", p: ["You can change the delivery address or time before the order leaves for delivery. Message us on WhatsApp with your order number.", "If the new address has a higher delivery fee, we'll tell you the difference first."] },
      { h: "If the recipient isn't available", p: ["The courier calls the recipient twice and waits 15 minutes. If they can't reach them, we'll contact you to agree on another time or address; an extra delivery fee may apply."] },
      { h: "Small differences in flowers", p: ["Some flowers vary in colour or size with the season. If a flower isn't available, the florist swaps it for one of the same value and style, and you'll see it in the photo before delivery."] },
      { h: "Refunds", p: ["Refunds go back to the original payment method within 7 business days of approval."] },
    ],
  },
  terms: {
    title: "Terms & conditions",
    intro: "By using Warda and placing an order, you agree to these terms.",
    sections: [
      { h: "Orders and prices", p: ["All prices are in Egyptian pounds. The delivery fee is shown at checkout before you confirm.", "An order is confirmed once payment arrives (InstaPay) or once we confirm it with you (cash on delivery).", "We may decline an order; if we do, any amount paid is refunded in full."] },
      { h: "Delivery", p: ["We deliver to the areas and time windows on the “Delivery & areas” page. A time window is a range, not an exact time.", "You are responsible for the recipient's details and phone number being correct."] },
      { h: "Card messages", p: ["We write your card message as you typed it. We may refuse messages that are abusive or inappropriate."] },
      { h: "Photos", p: ["Product photos are illustrative; every bouquet is hand-tied, so yours will be very close with small differences."] },
      { h: "Changes to these terms", p: ["We may update these terms; the version on the site when you order applies to that order."] },
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: "We collect as little as we need to deliver your order, and we never sell it.",
    sections: [
      { h: "What we collect", p: ["Your name and phone; the recipient's name, phone and address; the card message; and the transfer screenshot if you pay by InstaPay."] },
      { h: "Why", p: ["To prepare and deliver your order, update you on WhatsApp and check your payment.", "We don't send marketing messages unless you ask for them."] },
      { h: "Who sees it", p: ["The Warda team; the courier only sees the recipient's name, phone and address.", "Data is stored on Supabase servers, and transfer screenshots are kept private."] },
      { h: "On your device", p: ["The site remembers your cart, chosen city and recently viewed products on your device only. We use no ads or third-party trackers."] },
      { h: "Deleting your data", p: ["To have your data deleted, contact us from the “Contact us” page with your phone number; we'll delete it within 7 days, except what the law requires us to keep."] },
    ],
  },
};

export const getInfoPage = (lang: Lang, key: Key): InfoPage => (lang === "en" ? en : ar)[key];
