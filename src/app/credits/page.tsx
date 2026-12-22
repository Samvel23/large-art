import type { Metadata } from "next";
import { LegalDocument } from "../../components/organisms/LegalDocument/LegalDocument";
import { SitePage } from "../../components/templates/SitePage/SitePage";

export const metadata: Metadata = {
  title: "Հեղինակային իրավունք և աղբյուրներ | Large-art Studio",
};

const CreditsPage = () => (
  <SitePage>
    <LegalDocument page="credits" />
  </SitePage>
);

export default CreditsPage;
