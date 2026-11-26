import type { TLocalizedText } from "./studio";

export interface IDataMatrixFeature {
  id: string;
  title: TLocalizedText;
  description: TLocalizedText;
}

export interface IDataMatrixLandingData {
  proofPoints: IDataMatrixFeature[];
  applications: IDataMatrixFeature[];
  process: IDataMatrixFeature[];
}

export interface IDataMatrixRepository {
  getLandingData: () => Promise<IDataMatrixLandingData>;
}
