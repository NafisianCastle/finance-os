import type { Locale } from "@/i18n/config";

export type GuideSection = { heading: string; body: string[]; steps?: string[] };
export type Guide = { title: string; description: string; summary: string; sections: GuideSection[] };

/**
 * Short how-to guides built around questions people search for. Each opens
 * with a direct answer (summary) that search and AI engines can quote.
 */
/** ISO dates; bump `updated` whenever a guide's text changes in either language. */
type GuideDates = { published: string; updated: string };

export const GUIDES: Record<string, GuideDates & Record<Locale, Guide>> = {
  "track-expenses-in-taka": {
    published: "2026-12-06",
    updated: "2026-12-06",
    en: {
      title: "How to track your daily expenses in taka",
      description:
        "A simple way to track daily spending in Bangladesh across cash, bKash, Nagad and bank, in a few seconds a day.",
      summary:
        "To track daily expenses in taka, write down every cost when it happens, keep one balance for each place your money sits (cash, bKash, Nagad, bank), group costs into a few categories, and check the totals once a week. An expense tracker app makes each entry take a few seconds.",
      sections: [
        {
          heading: "Why track your spending?",
          body: [
            "Most people underestimate small daily costs such as tea, rickshaw fares, mobile recharge and food delivery. Writing them down for even one month shows where your money really goes, which makes it much easier to save or to set a realistic budget.",
          ],
        },
        {
          heading: "Step by step",
          body: [],
          steps: [
            "List where you keep money: cash in hand, bKash, Nagad, and each bank account. Note today's balance for each.",
            "Pick 6 to 10 categories that match your life, for example food, transport, rent, utilities, mobile and internet, family, health and shopping.",
            "Record each expense right away, with the amount, category and which account paid. Doing it at the moment takes seconds; doing it from memory at night means costs get missed.",
            "Record income and transfers too, such as salary into the bank or cashing out from bKash, so every balance stays correct.",
            "Once a week, compare each balance with the real one. If they differ, you missed something: add it now while you still remember.",
            "At the end of the month, look at the total for each category and decide what to change next month.",
          ],
        },
        {
          heading: "How Finance OS helps",
          body: [
            "In Finance OS, quick add saves an expense in a few taps and remembers your usual shops and categories. You can paste the SMS from bKash, Nagad or your bank and it fills in the amount. Each account keeps its own balance, and reports show where the money went each month. It is free, works offline and is available in Bangla.",
          ],
        },
      ],
    },
    bn: {
      title: "টাকায় প্রতিদিনের খরচের হিসাব কীভাবে রাখবেন",
      description:
        "ক্যাশ, বিকাশ, নগদ ও ব্যাংক মিলিয়ে বাংলাদেশে প্রতিদিনের খরচের হিসাব রাখার সহজ উপায়, দিনে মাত্র কয়েক সেকেন্ডে।",
      summary:
        "টাকায় প্রতিদিনের খরচের হিসাব রাখতে প্রতিটি খরচ সাথে সাথে লিখে ফেলুন, টাকা যেখানে যেখানে থাকে (ক্যাশ, বিকাশ, নগদ, ব্যাংক) প্রতিটির আলাদা ব্যালান্স রাখুন, খরচগুলো কয়েকটি ক্যাটাগরিতে ভাগ করুন, আর সপ্তাহে একবার মোট হিসাব মিলিয়ে দেখুন। একটি খরচের হিসাবের অ্যাপ থাকলে প্রতিটি এন্ট্রি কয়েক সেকেন্ডেই হয়ে যায়।",
      sections: [
        {
          heading: "খরচের হিসাব কেন রাখবেন?",
          body: [
            "চা, রিকশা ভাড়া, মোবাইল রিচার্জ বা খাবার ডেলিভারির মতো ছোট ছোট দৈনিক খরচ বেশিরভাগ মানুষই কম করে ধরেন। মাত্র এক মাস লিখে রাখলেই বোঝা যায় টাকা আসলে কোথায় যাচ্ছে, ফলে সঞ্চয় করা বা বাস্তবসম্মত বাজেট করা অনেক সহজ হয়।",
          ],
        },
        {
          heading: "ধাপে ধাপে",
          body: [],
          steps: [
            "টাকা কোথায় কোথায় রাখেন তার তালিকা করুন: হাতের ক্যাশ, বিকাশ, নগদ আর প্রতিটি ব্যাংক অ্যাকাউন্ট। প্রতিটির আজকের ব্যালান্স লিখে রাখুন।",
            "আপনার জীবনের সাথে মেলে এমন ৬ থেকে ১০টি ক্যাটাগরি বেছে নিন, যেমন খাবার, যাতায়াত, বাসা ভাড়া, বিল, মোবাইল ও ইন্টারনেট, পরিবার, স্বাস্থ্য ও কেনাকাটা।",
            "প্রতিটি খরচ সাথে সাথে লিখুন: টাকার অঙ্ক, ক্যাটাগরি আর কোন অ্যাকাউন্ট থেকে দিলেন। তখনই লিখলে কয়েক সেকেন্ড লাগে; রাতে মনে করে লিখতে গেলে অনেক খরচ বাদ পড়ে যায়।",
            "আয় ও ট্রান্সফারও লিখুন, যেমন ব্যাংকে বেতন আসা বা বিকাশ থেকে ক্যাশ আউট, যাতে প্রতিটি ব্যালান্স ঠিক থাকে।",
            "সপ্তাহে একবার প্রতিটি ব্যালান্স আসল ব্যালান্সের সাথে মিলিয়ে দেখুন। না মিললে কিছু বাদ পড়েছে: মনে থাকতে থাকতেই এখন যোগ করুন।",
            "মাস শেষে প্রতিটি ক্যাটাগরির মোট খরচ দেখুন, আর পরের মাসে কী বদলাবেন ঠিক করুন।",
          ],
        },
        {
          heading: "Finance OS কীভাবে সাহায্য করে",
          body: [
            "Finance OS-এ কুইক অ্যাড দিয়ে কয়েক ট্যাপেই খরচ লেখা যায়, আর এটি আপনার নিয়মিত দোকান ও ক্যাটাগরি মনে রাখে। বিকাশ, নগদ বা ব্যাংকের SMS পেস্ট করলে টাকার অঙ্ক নিজেই বসে যায়। প্রতিটি অ্যাকাউন্টের আলাদা ব্যালান্স থাকে, আর রিপোর্টে দেখা যায় প্রতি মাসে টাকা কোথায় গেল। এটি বিনামূল্যে, অফলাইনে চলে, আর বাংলায় পাওয়া যায়।",
          ],
        },
      ],
    },
  },
  "monthly-budget-bangladesh": {
    published: "2026-12-06",
    updated: "2026-12-06",
    en: {
      title: "How to make a simple monthly budget in Bangladesh",
      description:
        "Build a monthly budget in taka from your income, fixed costs and savings goal, then keep to it through the month.",
      summary:
        "To make a monthly budget, start from your take-home income, subtract fixed costs such as rent, bills and loan payments, set aside savings first, and split what is left across categories like food and transport. Then track spending against each limit during the month and adjust next month.",
      sections: [
        {
          heading: "Step by step",
          body: [],
          steps: [
            "Write down your take-home income for the month: salary, business income, and any regular money from family.",
            "List fixed costs that are the same every month: rent, school fees, utility bills, internet, loan or installment payments.",
            "Decide how much to save before you spend. Even a small fixed amount each month, moved to a separate account or savings scheme on payday, adds up.",
            "Split the rest across flexible categories such as groceries, transport, eating out, family support and shopping. Use last month's spending as a starting point if you tracked it.",
            "Keep a small buffer for surprises like a doctor's visit or a festival gift, so one unexpected cost doesn't break the whole budget.",
            "During the month, check each category before a big purchase. At the end of the month, move limits toward what you actually spend, and keep the savings line the same or higher.",
          ],
        },
        {
          heading: "Common mistakes",
          body: [
            "Making the budget too tight in the first month, so it feels impossible and gets dropped. Forgetting yearly costs such as Eid shopping, school admission or insurance: divide them by 12 and budget a little each month. Not tracking spending, which makes the budget a guess.",
          ],
        },
        {
          heading: "How Finance OS helps",
          body: [
            "Finance OS suggests category budgets from your income, shows how much is left in each one, and warns you before you overspend. Smart Buy checks whether a purchase fits this month before you buy, and upcoming bills appear before they are due. It is free, works offline and is available in Bangla.",
          ],
        },
      ],
    },
    bn: {
      title: "বাংলাদেশে সহজ মাসিক বাজেট কীভাবে করবেন",
      description:
        "আয়, নির্দিষ্ট খরচ আর সঞ্চয়ের লক্ষ্য থেকে টাকায় মাসিক বাজেট তৈরি করুন, তারপর পুরো মাস সেটি মেনে চলুন।",
      summary:
        "মাসিক বাজেট করতে হাতে পাওয়া আয় থেকে শুরু করুন, তা থেকে বাসা ভাড়া, বিল ও কিস্তির মতো নির্দিষ্ট খরচ বাদ দিন, আগে সঞ্চয়ের টাকা সরিয়ে রাখুন, আর বাকিটা খাবার ও যাতায়াতের মতো ক্যাটাগরিতে ভাগ করুন। তারপর মাসজুড়ে প্রতিটি সীমার সাথে খরচ মিলিয়ে দেখুন আর পরের মাসে ঠিক করে নিন।",
      sections: [
        {
          heading: "ধাপে ধাপে",
          body: [],
          steps: [
            "মাসে হাতে পাওয়া আয় লিখুন: বেতন, ব্যবসার আয়, আর পরিবার থেকে নিয়মিত পাওয়া টাকা।",
            "প্রতি মাসে একই থাকে এমন নির্দিষ্ট খরচগুলো লিখুন: বাসা ভাড়া, স্কুলের বেতন, বিদ্যুৎ-গ্যাস-পানির বিল, ইন্টারনেট, ঋণ বা কিস্তি।",
            "খরচের আগেই ঠিক করুন কত টাকা সঞ্চয় করবেন। বেতনের দিনেই অল্প একটি নির্দিষ্ট অঙ্ক আলাদা অ্যাকাউন্ট বা সঞ্চয় স্কিমে সরিয়ে রাখলেও তা বাড়তে থাকে।",
            "বাকি টাকা বাজার, যাতায়াত, বাইরে খাওয়া, পরিবারকে সাহায্য ও কেনাকাটার মতো ক্যাটাগরিতে ভাগ করুন। গত মাসের খরচের হিসাব থাকলে সেটি থেকে শুরু করুন।",
            "ডাক্তার দেখানো বা উৎসবের উপহারের মতো হঠাৎ খরচের জন্য একটু বাড়তি রাখুন, যাতে একটি অপ্রত্যাশিত খরচে পুরো বাজেট ভেঙে না যায়।",
            "মাসের মধ্যে বড় কেনাকাটার আগে সংশ্লিষ্ট ক্যাটাগরি দেখে নিন। মাস শেষে সীমাগুলো আসল খরচের কাছাকাছি আনুন, আর সঞ্চয়ের অঙ্ক একই রাখুন বা বাড়ান।",
          ],
        },
        {
          heading: "সাধারণ ভুলগুলো",
          body: [
            "প্রথম মাসেই বাজেট খুব কড়া করা, ফলে তা অসম্ভব মনে হয় আর ছেড়ে দেওয়া হয়। ঈদের কেনাকাটা, স্কুলে ভর্তি বা বিমার মতো বছরে একবারের খরচ ভুলে যাওয়া: এগুলোকে ১২ দিয়ে ভাগ করে প্রতি মাসে অল্প করে রাখুন। খরচের হিসাব না রাখা, ফলে বাজেট শুধু আন্দাজ হয়ে থাকে।",
          ],
        },
        {
          heading: "Finance OS কীভাবে সাহায্য করে",
          body: [
            "Finance OS আপনার আয় থেকে ক্যাটাগরিভিত্তিক বাজেটের পরামর্শ দেয়, প্রতিটিতে কত বাকি আছে দেখায়, আর বেশি খরচের আগেই সতর্ক করে। স্মার্ট বাই কেনার আগেই দেখায় কেনাকাটাটি এই মাসের বাজেটে আঁটে কি না, আর সামনের বিলগুলো সময়ের আগেই দেখা যায়। এটি বিনামূল্যে, অফলাইনে চলে, আর বাংলায় পাওয়া যায়।",
          ],
        },
      ],
    },
  },
};

export const GUIDE_SLUGS = Object.keys(GUIDES);
