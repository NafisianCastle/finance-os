import { describe, expect, it } from "vitest";
import { DEFAULT_SMS_TEMPLATES, effectiveTemplates, parseSms } from "@/application/sms-import";

describe("parseSms", () => {
  it("reads a bKash received message", () => {
    const r = parseSms("You have received Tk 1,500.00 from 01712345678. Fee Tk 0.00. Balance Tk 2,300.50. TrxID ABC123 at 02/12/2026 10:15");
    expect(r).toMatchObject({ type: "income", amount: 1500, provider: "bKash", templateId: "bkash-received" });
    expect(r?.counterparty).toBe("01712345678");
  });

  it("reads a bKash payment as an expense with the merchant", () => {
    const r = parseSms("Payment Tk 450.00 to Pathao successful. Fee Tk 0.00. Balance Tk 800.00. TrxID XYZ");
    expect(r).toMatchObject({ type: "expense", amount: 450, provider: "bKash" });
    expect(r?.counterparty).toBe("Pathao");
  });

  it("reads Nagad money received and cash out", () => {
    expect(parseSms("Money Received. Amount: Tk 1,000.00 Sender: 01711111111 Ref: 123")).toMatchObject({ type: "income", amount: 1000, provider: "Nagad" });
    expect(parseSms("Cash Out Successful. Amount: Tk 500.00 Fee: Tk 9.25")).toMatchObject({ type: "expense", amount: 500, provider: "Nagad" });
  });

  it("reads Rocket and bank messages", () => {
    expect(parseSms("Tk1,200.00 received from 01911111111.")).toMatchObject({ type: "income", amount: 1200, provider: "Rocket" });
    expect(parseSms("BDT 3,250.50 has been debited from your A/C 1234 at SHWAPNO")).toMatchObject({ type: "expense", amount: 3250.5, provider: "Bank" });
    expect(parseSms("BDT 20,000 credited to your account")).toMatchObject({ type: "income", amount: 20000, provider: "Bank" });
  });

  it("understands Bangla digits", () => {
    expect(parseSms("Payment Tk ১২০.০০ to Foodpanda successful.")).toMatchObject({ type: "expense", amount: 120 });
  });

  it("falls back to a generic amount and guesses direction from keywords", () => {
    expect(parseSms("Your refund of Tk 99 is processed")).toMatchObject({ type: "income", amount: 99, templateId: "generic" });
    expect(parseSms("Purchase of Tk 75.50 at the shop")).toMatchObject({ type: "expense", amount: 75.5, templateId: "generic" });
  });

  it("returns null when there is no amount", () => {
    expect(parseSms("Hello there")).toBeNull();
    expect(parseSms("   ")).toBeNull();
  });

  it("ignores an invalid user-edited pattern and keeps the others working", () => {
    const templates = effectiveTemplates({ "bkash-received": { pattern: "([unclosed" } });
    expect(parseSms("Payment Tk 450 to Pathao successful.", templates)).toMatchObject({ amount: 450 });
  });
});

describe("effectiveTemplates", () => {
  it("drops disabled templates and applies edited patterns", () => {
    const t = effectiveTemplates({ "bank-debit": { disabled: true }, "bank-credit": { pattern: "custom (?<amount>\\d+)" } });
    expect(t.find((x) => x.id === "bank-debit")).toBeUndefined();
    expect(t.find((x) => x.id === "bank-credit")?.pattern).toBe("custom (?<amount>\\d+)");
    expect(t).toHaveLength(DEFAULT_SMS_TEMPLATES.length - 1);
  });
});
