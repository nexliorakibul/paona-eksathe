import { DateField, TextField, YesNoField } from "@/components/fields";
import type { Step } from "@/components/step-form";
import type { FormErrors } from "@/lib/claim-form";

export const joinedStep = (errors: FormErrors): Step => ({
  field: "joinedOn",
  short: "যোগ দেওয়ার তারিখ",
  question: <DateField name="joinedOn" label="কবে যোগ দিয়েছিলেন?" yearsBack={50} error={errors.joinedOn} />,
});

/** The wage questions, shared by the calculator and the group form. */
export const wageSteps = (errors: FormErrors): Step[] => [
  {
    field: "basic",
    short: "মূল বেতন",
    question: (
      <TextField
        name="basic"
        numeric
        label="মাসের মূল বেতন কত টাকা?"
        hint="বেতনের স্লিপে “মূল” বা “Basic” লেখা থাকে। মহার্ঘ ভাতা থাকলে যোগ করুন।"
        error={errors.basic}
      />
    ),
  },
  {
    field: "gross",
    short: "মোট বেতন",
    question: (
      <TextField
        name="gross"
        numeric
        label="মাসের মোট বেতন কত টাকা?"
        hint="বাড়িভাড়া, চিকিৎসা সব মিলিয়ে। ওভারটাইম বাদে।"
        error={errors.gross}
      />
    ),
  },
  {
    field: "unpaid",
    short: "বাকি মাস",
    question: (
      <TextField
        name="unpaid"
        numeric
        label="কত মাসের বেতন বাকি?"
        hint="আধা মাস হলে ০.৫ লিখুন। বাকি না থাকলে ০।"
        error={errors.unpaid}
      />
    ),
  },
  {
    field: "permanent",
    short: "স্থায়ী কি না",
    question: <YesNoField name="permanent" legend="স্থায়ী শ্রমিক ছিলেন?" error={errors.permanent} />,
  },
];
