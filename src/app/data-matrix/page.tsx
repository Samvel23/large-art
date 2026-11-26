import type { Metadata } from "next";
import { DataMatrixLanding } from "../../components/organisms/DataMatrixLanding/DataMatrixLanding";
import { getDataMatrixLandingData } from "../../services/dataMatrixService";

export const metadata: Metadata = {
  title: "Data Matrix Printing for Labels and Packaging | Large Art-Studio",
  description:
    "Data Matrix code printing for labels, packaging and documents, with repeat or unique codes and a sample scan before production.",
};

const DataMatrixPage = async () => {
  const data = await getDataMatrixLandingData();

  return <DataMatrixLanding data={data} />;
};

export default DataMatrixPage;
