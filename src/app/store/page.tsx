import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../../services/studioService";

const StorePage = async () => {
  const data = await getStudioPageData("store");

  return <StudioExperience route="store" data={data} />;
};

export default StorePage;
