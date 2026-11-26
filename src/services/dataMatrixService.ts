import { mockDataMatrixRepository } from "../repositories/mockDataMatrixRepository";
import type { IDataMatrixLandingData } from "../types/dataMatrix";

export const getDataMatrixLandingData =
  async (): Promise<IDataMatrixLandingData> =>
    mockDataMatrixRepository.getLandingData();
