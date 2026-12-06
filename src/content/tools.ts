import type { Locale } from "@/i18n/config";

export type ToolSlug = "zakat-calculator" | "emi-calculator" | "savings-goal-calculator";

export type ToolContent = {
  title: string;
  description: string;
  /** Answer-first paragraph that search and AI engines can quote. */
  summary: string;
  /** Input and result labels for the calculator itself. */
  labels: Record<string, string>;
  sections: { heading: string; body: string[] }[];
};

export const TOOLS: Record<ToolSlug, Record<Locale, ToolContent>> = {
  "zakat-calculator": {
    en: {
      title: "Zakat calculator for Bangladesh (in taka)",
      description:
        "Work out how much zakat you owe in taka: add your savings, gold, silver and investments, subtract debts, and check against the nisab in bhori.",
      summary:
        "Zakat is 2.5% of the wealth you have held for a lunar year, once your net wealth is at or above the nisab. The nisab is the value of 7.5 bhori (87.48 g) of gold or 52.5 bhori (612.36 g) of silver. For example, with net wealth of ৳5,00,000 above the nisab, zakat is ৳12,500.",
      labels: {
        cash: "Cash, bank, bKash and Nagad balances",
        metals: "Value of gold and silver you own",
        investments: "Investments, savings certificates and shares",
        business: "Business stock and money owed to you",
        debts: "Debts and bills due now",
        nisabMetal: "Nisab based on",
        gold: "Gold (7.5 bhori)",
        silver: "Silver (52.5 bhori)",
        pricePerBhori: "Today's price per bhori",
        net: "Net zakatable wealth",
        nisab: "Nisab",
        zakat: "Zakat due",
        notDue: "Below nisab: no zakat due",
        enterPrice: "Enter today's price per bhori to see the nisab.",
      },
      sections: [
        {
          heading: "How zakat is calculated",
          body: [
            "Add up everything zakat applies to: cash, bank and mobile wallet balances, gold and silver, investments and savings certificates, business stock, and money others owe you that you expect to get back. Subtract debts and bills that are due now. If what is left is at or above the nisab, zakat is 2.5% of it.",
            "Many scholars recommend the silver nisab because it is lower, so more people give. Others use gold. Get today's price per bhori from your jeweller or from the Bangladesh Jewellers Association (BAJUS).",
          ],
        },
        {
          heading: "A note on rulings",
          body: [
            "This calculator follows the common method. Scholars differ on details such as which nisab to use and whether jewellery worn every day counts. For your own situation, ask a scholar you trust.",
          ],
        },
      ],
    },
    bn: {
      title: "যাকাত ক্যালকুলেটর (টাকায়, বাংলাদেশের জন্য)",
      description:
        "টাকায় আপনার যাকাত কত হবে হিসাব করুন: সঞ্চয়, সোনা, রুপা ও বিনিয়োগ যোগ করুন, ঋণ বাদ দিন, আর ভরিতে নিসাবের সাথে মিলিয়ে দেখুন।",
      summary:
        "নিট সম্পদ নিসাবের সমান বা বেশি হলে এবং এক চান্দ্র বছর ধরে থাকলে তার ২.৫% যাকাত দিতে হয়। নিসাব হলো ৭.৫ ভরি (৮৭.৪৮ গ্রাম) সোনা বা ৫২.৫ ভরি (৬১২.৩৬ গ্রাম) রুপার দাম। যেমন, নিসাবের বেশি ৳৫,০০,০০০ নিট সম্পদ থাকলে যাকাত ৳১২,৫০০।",
      labels: {
        cash: "ক্যাশ, ব্যাংক, বিকাশ ও নগদের ব্যালান্স",
        metals: "আপনার সোনা ও রুপার দাম",
        investments: "বিনিয়োগ, সঞ্চয়পত্র ও শেয়ার",
        business: "ব্যবসার মালামাল ও অন্যের কাছে পাওনা টাকা",
        debts: "এখন পরিশোধযোগ্য ঋণ ও বিল",
        nisabMetal: "নিসাবের ভিত্তি",
        gold: "সোনা (৭.৫ ভরি)",
        silver: "রুপা (৫২.৫ ভরি)",
        pricePerBhori: "আজকের প্রতি ভরির দাম",
        net: "যাকাতযোগ্য নিট সম্পদ",
        nisab: "নিসাব",
        zakat: "যাকাত",
        notDue: "নিসাবের কম: যাকাত ফরজ নয়",
        enterPrice: "নিসাব দেখতে আজকের প্রতি ভরির দাম লিখুন।",
      },
      sections: [
        {
          heading: "যাকাত কীভাবে হিসাব হয়",
          body: [
            "যেসব সম্পদে যাকাত আসে সব যোগ করুন: ক্যাশ, ব্যাংক ও মোবাইল ওয়ালেটের ব্যালান্স, সোনা ও রুপা, বিনিয়োগ ও সঞ্চয়পত্র, ব্যবসার মালামাল, আর অন্যের কাছে যে টাকা ফেরত পাওয়ার আশা করেন। এখন পরিশোধযোগ্য ঋণ ও বিল বাদ দিন। বাকি অঙ্ক নিসাবের সমান বা বেশি হলে তার ২.৫% যাকাত।",
            "অনেক আলেম রুপার নিসাব ব্যবহারের পরামর্শ দেন, কারণ এটি কম, ফলে বেশি মানুষ যাকাত দেন। কেউ কেউ সোনার নিসাব ব্যবহার করেন। আজকের প্রতি ভরির দাম আপনার জুয়েলারি দোকান বা বাংলাদেশ জুয়েলার্স সমিতি (বাজুস) থেকে জেনে নিন।",
          ],
        },
        {
          heading: "মাসআলা নিয়ে একটি কথা",
          body: [
            "এই ক্যালকুলেটর প্রচলিত পদ্ধতি অনুসরণ করে। কোন নিসাব ব্যবহার করবেন বা প্রতিদিন পরা গয়না হিসাবে আসবে কি না, এমন বিষয়ে আলেমদের মত ভিন্ন। আপনার নিজের ক্ষেত্রে একজন বিশ্বস্ত আলেমের পরামর্শ নিন।",
          ],
        },
      ],
    },
  },
  "emi-calculator": {
    en: {
      title: "Loan EMI calculator (in taka)",
      description:
        "Find the monthly instalment (EMI) for a home, car or personal loan in Bangladesh, plus the total interest you will pay.",
      summary:
        "EMI (equated monthly instalment) is the fixed amount you pay each month on a loan. It depends on the loan amount, the yearly interest rate and the number of months. For example, a ৳1,00,000 loan at 12% a year over 12 months has an EMI of about ৳8,885, and you pay about ৳6,619 in interest.",
      labels: {
        principal: "Loan amount",
        rate: "Interest rate (% per year)",
        months: "Loan term (months)",
        monthly: "Monthly instalment (EMI)",
        totalInterest: "Total interest",
        totalPayment: "Total you pay",
      },
      sections: [
        {
          heading: "How EMI is calculated",
          body: [
            "Banks in Bangladesh usually charge interest on the reducing balance: each month, interest is charged on what you still owe, and the rest of your instalment pays down the loan. The formula is EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the monthly rate (yearly rate ÷ 12 ÷ 100) and n is the number of months.",
            "A longer term lowers the EMI but raises the total interest. Some lenders also add a processing fee or insurance, so ask for the full cost before you sign.",
          ],
        },
      ],
    },
    bn: {
      title: "লোনের ইএমআই ক্যালকুলেটর (টাকায়)",
      description:
        "বাংলাদেশে বাড়ি, গাড়ি বা পার্সোনাল লোনের মাসিক কিস্তি (ইএমআই) আর মোট কত সুদ দিতে হবে তা হিসাব করুন।",
      summary:
        "ইএমআই হলো লোনের জন্য প্রতি মাসে দেওয়া নির্দিষ্ট কিস্তি। এটি নির্ভর করে লোনের অঙ্ক, বার্ষিক সুদের হার আর কত মাসের লোন তার ওপর। যেমন, ১২% বার্ষিক সুদে ১২ মাসের জন্য ৳১,০০,০০০ লোনের ইএমআই প্রায় ৳৮,৮৮৫, আর মোট সুদ প্রায় ৳৬,৬১৯।",
      labels: {
        principal: "লোনের অঙ্ক",
        rate: "সুদের হার (বার্ষিক %)",
        months: "লোনের মেয়াদ (মাস)",
        monthly: "মাসিক কিস্তি (ইএমআই)",
        totalInterest: "মোট সুদ",
        totalPayment: "মোট পরিশোধ",
      },
      sections: [
        {
          heading: "ইএমআই কীভাবে হিসাব হয়",
          body: [
            "বাংলাদেশের ব্যাংকগুলো সাধারণত ক্রমহ্রাসমান স্থিতির ওপর সুদ নেয়: প্রতি মাসে যত টাকা বাকি আছে তার ওপর সুদ ধরা হয়, আর কিস্তির বাকি অংশ দিয়ে লোন কমে। সূত্রটি হলো ইএমআই = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), যেখানে P লোনের অঙ্ক, r মাসিক সুদের হার (বার্ষিক হার ÷ ১২ ÷ ১০০) আর n মাসের সংখ্যা।",
            "মেয়াদ বেশি হলে ইএমআই কমে, কিন্তু মোট সুদ বাড়ে। কিছু প্রতিষ্ঠান প্রসেসিং ফি বা বিমাও যোগ করে, তাই সই করার আগে মোট খরচ জেনে নিন।",
          ],
        },
      ],
    },
  },
  "savings-goal-calculator": {
    en: {
      title: "Savings goal calculator: how much to save each month",
      description:
        "Find out how much to save each month in taka to reach a goal such as Hajj, a wedding, a phone or an emergency fund by a set date.",
      summary:
        "To find how much to save each month, subtract what you have already saved from your goal and divide by the number of months left. For example, to reach ৳1,00,000 in 12 months with ৳40,000 already saved, save ৳5,000 a month. If your savings earn a return, you need a little less.",
      labels: {
        goal: "Goal amount",
        saved: "Already saved",
        months: "Months to reach it",
        rate: "Expected return (% per year, optional)",
        monthly: "Save each month",
        reached: "You have already reached this goal.",
      },
      sections: [
        {
          heading: "How it is calculated",
          body: [
            "With no return, the monthly amount is (goal − already saved) ÷ months. With a return, the calculator assumes it is added monthly, so both what you have saved and each new deposit grow until the goal date.",
            "Savings certificates, DPS and fixed deposits in Bangladesh pay different rates and some have tax deducted, so use a rate you can actually expect after tax. Leave it at 0 to be safe.",
          ],
        },
      ],
    },
    bn: {
      title: "সঞ্চয় লক্ষ্য ক্যালকুলেটর: প্রতি মাসে কত জমাবেন",
      description:
        "হজ, বিয়ে, ফোন বা জরুরি তহবিলের মতো কোনো লক্ষ্যে নির্দিষ্ট সময়ের মধ্যে পৌঁছাতে প্রতি মাসে টাকায় কত জমাতে হবে জেনে নিন।",
      summary:
        "প্রতি মাসে কত জমাতে হবে জানতে লক্ষ্যের অঙ্ক থেকে যা জমানো আছে তা বাদ দিয়ে বাকি মাসের সংখ্যা দিয়ে ভাগ করুন। যেমন, ৳৪০,০০০ জমানো থাকলে ১২ মাসে ৳১,০০,০০০-এ পৌঁছাতে প্রতি মাসে ৳৫,০০০ জমান। সঞ্চয়ে মুনাফা পেলে একটু কম লাগবে।",
      labels: {
        goal: "লক্ষ্যের অঙ্ক",
        saved: "ইতিমধ্যে জমানো",
        months: "কত মাসে পৌঁছাতে চান",
        rate: "প্রত্যাশিত মুনাফা (বার্ষিক %, ঐচ্ছিক)",
        monthly: "প্রতি মাসে জমান",
        reached: "আপনি ইতিমধ্যে এই লক্ষ্যে পৌঁছে গেছেন।",
      },
      sections: [
        {
          heading: "কীভাবে হিসাব হয়",
          body: [
            "মুনাফা না থাকলে মাসিক অঙ্ক = (লক্ষ্য − জমানো) ÷ মাস। মুনাফা থাকলে ক্যালকুলেটর ধরে নেয় তা প্রতি মাসে যোগ হয়, ফলে জমানো টাকা আর প্রতিটি নতুন জমা দুটোই লক্ষ্যের দিন পর্যন্ত বাড়ে।",
            "বাংলাদেশে সঞ্চয়পত্র, ডিপিএস ও এফডিআর-এর মুনাফার হার আলাদা, আর কিছুতে কর কাটা হয়, তাই কর বাদে যে হার আসলেই আশা করেন সেটি দিন। নিরাপদ থাকতে ০ রাখুন।",
          ],
        },
      ],
    },
  },
};

export const TOOL_SLUGS = Object.keys(TOOLS) as ToolSlug[];
