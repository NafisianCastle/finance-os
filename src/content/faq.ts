import type { Locale } from "@/i18n/config";

export type FaqItem = { q: string; a: string };

/**
 * Plain, direct answers: these are what search and AI engines quote, so the
 * first sentence of each answer should stand on its own.
 */
export const FAQ: Record<Locale, FaqItem[]> = {
  en: [
    {
      q: "What is Finance OS?",
      a: "Finance OS is a free personal finance app for Bangladesh. It tracks income and spending in taka (BDT), keeps balances for cash, bKash, Nagad and bank accounts, and helps you plan budgets, savings goals and debts. It runs in the browser, installs like an app, and works in English and Bangla.",
    },
    {
      q: "Is Finance OS free?",
      a: "Yes. Finance OS is free to use, with no ads. The code is open source under the MIT licence.",
    },
    {
      q: "Do I need an account to use Finance OS?",
      a: "No. You can start without an account and everything is saved on your device. Create a free account only if you want to back up your data, use it on more than one device, or share with your household.",
    },
    {
      q: "Does Finance OS work offline?",
      a: "Yes. Once the app has loaded, you can add and edit transactions, budgets and accounts without internet. If you have an account, changes sync the next time you are online.",
    },
    {
      q: "Can I track bKash and Nagad in Finance OS?",
      a: "Yes. Add bKash, Nagad, bank and cash as separate accounts and Finance OS keeps a balance for each. You can also paste a bKash, Nagad or bank SMS and the app fills in the amount for you. It does not connect to your bKash, Nagad or bank account directly.",
    },
    {
      q: "Where is my financial data stored?",
      a: "Your data is stored in your browser on your own device. It is only copied to the cloud if you create an account and turn on sync. You can export all of your data as a JSON file from Settings at any time.",
    },
    {
      q: "Can I use Finance OS in Bangla?",
      a: "Yes. The whole app is available in Bangla and English, and you can switch language in Settings. Amounts can be shown in lakh and crore.",
    },
    {
      q: "Can my family share one budget?",
      a: "Yes. With a free account you can create a household, invite others with a code or link, and share accounts, transactions and budgets with them.",
    },
    {
      q: "How do I install Finance OS on my phone?",
      a: "Open the site in your phone's browser. On Android in Chrome, tap the menu and choose Install app or Add to Home screen. On iPhone in Safari, tap Share and then Add to Home Screen. It then opens like any other app.",
    },
    {
      q: "Can I use a currency other than taka?",
      a: "Yes. Taka (BDT) is the default, and you can choose another currency, such as US dollars, rupees or riyals, when you set up the app.",
    },
  ],
  bn: [
    {
      q: "Finance OS কী?",
      a: "Finance OS বাংলাদেশের জন্য একটি বিনামূল্যের ব্যক্তিগত হিসাবের অ্যাপ। এটি টাকায় আয় ও খরচের হিসাব রাখে, ক্যাশ, বিকাশ, নগদ ও ব্যাংক অ্যাকাউন্টের ব্যালান্স রাখে, আর বাজেট, সঞ্চয়ের লক্ষ্য ও ঋণের পরিকল্পনায় সাহায্য করে। এটি ব্রাউজারে চলে, অ্যাপের মতো ইনস্টল করা যায়, আর বাংলা ও ইংরেজিতে কাজ করে।",
    },
    {
      q: "Finance OS কি বিনামূল্যে?",
      a: "হ্যাঁ। Finance OS ব্যবহার করতে কোনো টাকা লাগে না, কোনো বিজ্ঞাপনও নেই। এর কোড MIT লাইসেন্সে ওপেন সোর্স।",
    },
    {
      q: "Finance OS ব্যবহার করতে কি অ্যাকাউন্ট লাগে?",
      a: "না। অ্যাকাউন্ট ছাড়াই শুরু করতে পারেন, সব তথ্য আপনার ডিভাইসে সংরক্ষিত থাকে। তথ্যের ব্যাকআপ, একাধিক ডিভাইসে ব্যবহার বা পরিবারের সাথে শেয়ার করতে চাইলে তবেই বিনামূল্যে অ্যাকাউন্ট খুলুন।",
    },
    {
      q: "Finance OS কি অফলাইনে চলে?",
      a: "হ্যাঁ। অ্যাপটি একবার লোড হলে ইন্টারনেট ছাড়াই লেনদেন, বাজেট ও অ্যাকাউন্ট যোগ বা বদল করা যায়। অ্যাকাউন্ট থাকলে পরের বার অনলাইনে এলে পরিবর্তনগুলো সিঙ্ক হয়ে যায়।",
    },
    {
      q: "Finance OS-এ কি বিকাশ ও নগদের হিসাব রাখা যায়?",
      a: "হ্যাঁ। বিকাশ, নগদ, ব্যাংক ও ক্যাশ আলাদা অ্যাকাউন্ট হিসেবে যোগ করুন, Finance OS প্রতিটির ব্যালান্স রাখবে। বিকাশ, নগদ বা ব্যাংকের SMS পেস্ট করলে টাকার অঙ্ক নিজেই বসে যায়। তবে অ্যাপটি সরাসরি আপনার বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টের সাথে যুক্ত হয় না।",
    },
    {
      q: "আমার আর্থিক তথ্য কোথায় থাকে?",
      a: "আপনার তথ্য আপনার নিজের ডিভাইসের ব্রাউজারে থাকে। অ্যাকাউন্ট খুলে সিঙ্ক চালু করলে তবেই ক্লাউডে কপি হয়। সেটিংস থেকে যেকোনো সময় সব তথ্য JSON ফাইল হিসেবে এক্সপোর্ট করতে পারেন।",
    },
    {
      q: "Finance OS কি বাংলায় ব্যবহার করা যায়?",
      a: "হ্যাঁ। পুরো অ্যাপটি বাংলা ও ইংরেজিতে আছে, সেটিংস থেকে ভাষা বদলানো যায়। টাকার অঙ্ক লাখ ও কোটিতে দেখানো যায়।",
    },
    {
      q: "পরিবারের সবাই কি একসাথে বাজেট করতে পারে?",
      a: "হ্যাঁ। বিনামূল্যের অ্যাকাউন্ট দিয়ে একটি পরিবার (হাউসহোল্ড) তৈরি করে কোড বা লিংক দিয়ে অন্যদের আমন্ত্রণ জানান, তারপর অ্যাকাউন্ট, লেনদেন ও বাজেট তাদের সাথে শেয়ার করুন।",
    },
    {
      q: "ফোনে Finance OS কীভাবে ইনস্টল করব?",
      a: "ফোনের ব্রাউজারে সাইটটি খুলুন। অ্যান্ড্রয়েডে Chrome-এর মেনু থেকে Install app বা Add to Home screen বেছে নিন। আইফোনে Safari-তে Share চেপে Add to Home Screen বেছে নিন। এরপর এটি অন্য যেকোনো অ্যাপের মতোই খোলে।",
    },
    {
      q: "টাকা ছাড়া অন্য মুদ্রায় কি হিসাব রাখা যায়?",
      a: "হ্যাঁ। ডিফল্ট মুদ্রা টাকা (BDT), তবে অ্যাপ সেটআপের সময় মার্কিন ডলার, রুপি বা রিয়ালের মতো অন্য মুদ্রা বেছে নিতে পারেন।",
    },
  ],
};
