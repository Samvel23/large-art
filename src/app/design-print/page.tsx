import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../../services/studioService";

const DesignPrintPage = async () => {
  const data = await getStudioPageData("design-print");

  return <StudioExperience route="design-print" data={data} />;
};

export default DesignPrintPage;
