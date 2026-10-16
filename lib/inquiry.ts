export const contactEmail = "ronaldoli3721@gmail.com";
export const inquiryTopics = ["collaboration", "opportunity", "question", "feedback"] as const;
export type InquiryTopic = typeof inquiryTopics[number];
export type Inquiry = { name: string; email: string; topic: InquiryTopic; message: string };
export const inquiryLabels = {
  en: { collaboration: "Collaboration", opportunity: "Professional opportunity", question: "A question or shared interest", feedback: "Website feedback" },
  zh: { collaboration: "合作交流", opportunity: "职业机会", question: "问题与共同兴趣", feedback: "网站反馈" },
};
export function validContactEndpoint(value?: string) { return value && /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]{6,32}$/.test(value) ? value : ""; }
export const contactEndpoint = validContactEndpoint(process.env.NEXT_PUBLIC_CONTACT_ENDPOINT);
const singleLine = (value: string) => value.replace(/[\r\n\u0000-\u001f\u007f]+/g, " ").trim();
export function inquiryDraft(data: Inquiry, locale: "en" | "zh") {
  const topic = inquiryLabels[locale][data.topic] ?? inquiryLabels[locale].question;
  const subject = `[ronaldoli.com] ${topic} — ${singleLine(data.name).slice(0, 100)}`;
  const body = `${locale === "zh" ? "你好 Ronaldo，" : "Hello Ronaldo,"}\n\n${data.message.trim().slice(0, 4000)}\n\n---\n${locale === "zh" ? "姓名" : "Name"}: ${singleLine(data.name).slice(0, 100)}\n${locale === "zh" ? "回复邮箱" : "Reply email"}: ${singleLine(data.email).slice(0, 200)}\n${locale === "zh" ? "话题" : "Topic"}: ${topic}\n${locale === "zh" ? "来源" : "From"}: https://www.ronaldoli.com/${locale === "zh" ? "zh/" : ""}contact`;
  return { subject, body, text: `${locale === "zh" ? "收件人：Ronaldo Li" : "To: Ronaldo Li"}\n${locale === "zh" ? "主题" : "Subject"}: ${subject}\n\n${body}`, copyText: `To: ${contactEmail}\nSubject: ${subject}\n\n${body}`, href: `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
export async function deliverInquiry(endpoint: string, data: Inquiry, locale: "en" | "zh", signal: AbortSignal, request: typeof fetch = fetch) {
  if (!validContactEndpoint(endpoint)) throw new Error("configuration");
  const response = await request(endpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ name: singleLine(data.name), email: singleLine(data.email), topic: inquiryLabels[locale][data.topic], message: data.message.trim(), _subject: inquiryDraft(data, locale).subject }), signal });
  if (!response.ok) throw new Error(response.status === 429 ? "rate-limit" : "delivery");
  const result = await response.json();
  if (result.ok !== true) throw new Error("delivery");
}
