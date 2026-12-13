import type { IInquiry, IInquiryRepository } from "../types/studio";

// TODO(backend): replace this in-memory mock with a real persistence layer
// (e.g. INSERT into an `inquiries` table + store attachments in object storage,
// then notify the studio by email). Keep the IInquiryRepository contract.
const receivedInquiries: IInquiry[] = [];

export const mockInquiryRepository: IInquiryRepository = {
  create: async (inquiry) => {
    // Mock keeps metadata only so uploaded buffers are not retained in memory.
    receivedInquiries.push({
      ...inquiry,
      attachments: inquiry.attachments?.map((attachment) => ({
        ...attachment,
        data: new ArrayBuffer(0),
      })),
    });
  },
};
