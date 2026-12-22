import type { Metadata } from "next";
import { LegalDocument } from "../../components/organisms/LegalDocument/LegalDocument";
import { SitePage } from "../../components/templates/SitePage/SitePage";

export const metadata: Metadata = {
  title: "Իրավական ծանուցում | Large-art Studio",
};

const LegalNoticePage = () => (
  <SitePage>
    <LegalDocument page="legal" />
  </SitePage>
);

export default LegalNoticePage;
