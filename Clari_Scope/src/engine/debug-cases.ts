import type { Status } from "@/types";
export const engineCases: { text: string; label: string; status: Status; value?: number }[] = [
  {
    text: "Add online payment if we decide to sell products",
    label: "online payment",
    status: "Conditional",
  },
  {
    text: "I do not want user registration",
    label: "user registration",
    status: "Explicitly Rejected",
  },
  { text: "We don't want payment", label: "payment", status: "Explicitly Rejected" },
  { text: "Payment if needed", label: "payment", status: "Conditional" },
  { text: "not sure about payment", label: "payment", status: "Unclear" },
  { text: "no more than 5 pages", label: "page count", status: "Confirmed" },
  { text: "We need a contact form", label: "contact form", status: "Confirmed" },
  { text: "Maybe add a blog later", label: "blog", status: "Conditional" },
  { text: "Launch within 10 days", label: "deadline", status: "Confirmed" },
  { text: "We need five pages.", label: "page count", status: "Confirmed", value: 5 },
  { text: "I'll send the logo.", label: "logo from client", status: "Confirmed" },
];
export const GOLDEN_SAMPLE =
  "We need a modern website quickly. It should have a contact form and a few pages. Add online payment. I'll send the logo.";
