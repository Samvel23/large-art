import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../../services/studioService";

const ServicesPage = async () => {
  const data = await getStudioPageData("services");

  return <StudioExperience route="services" data={data} />;
};

export default ServicesPage;
