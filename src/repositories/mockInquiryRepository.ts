import type { IInquiry, IInquiryRepository } from "../types/studio";

const receivedInquiries: IInquiry[] = [];

export const mockInquiryRepository: IInquiryRepository = {
  create: async (inquiry) => {
    receivedInquiries.push(inquiry);
  },
};
