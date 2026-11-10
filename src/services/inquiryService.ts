import { mockInquiryRepository } from "../repositories/mockInquiryRepository";
import type { IInquiry } from "../types/studio";

const isInquiry = (value: unknown): value is IInquiry => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const inquiry = value as Record<string, unknown>;

  return (
    typeof inquiry.name === "string" &&
    typeof inquiry.email === "string" &&
    typeof inquiry.phone === "string" &&
    typeof inquiry.message === "string"
  );
};

export const createInquiry = async (value: unknown): Promise<void> => {
  if (!isInquiry(value)) {
    throw new Error("INQUIRY_INVALID: Please provide a valid inquiry.");
  }

  const inquiry: IInquiry = {
    name: value.name.trim(),
    email: value.email.trim(),
    phone: value.phone.trim(),
    message: value.message.trim(),
  };

  if (
    inquiry.name.length === 0 ||
    inquiry.name.length > 120 ||
    inquiry.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email) ||
    inquiry.phone.length > 40 ||
    inquiry.message.length === 0 ||
    inquiry.message.length > 4000
  ) {
    throw new Error("INQUIRY_INVALID: Inquiry fields are invalid.");
  }

  await mockInquiryRepository.create(inquiry);
};
