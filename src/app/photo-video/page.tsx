import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../../services/studioService";

const PhotoVideoPage = async () => {
  const data = await getStudioPageData("photo-video");

  return <StudioExperience route="photo-video" data={data} />;
};

export default PhotoVideoPage;
