import { StudioExperience } from "../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../services/studioService";

const HomePage = async () => {
  const data = await getStudioPageData("home");

  return <StudioExperience route="home" data={data} />;
};

export default HomePage;
