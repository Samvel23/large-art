import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { getStudioPageData } from "../../services/studioService";

const ContactsPage = async () => {
  const data = await getStudioPageData("contacts");

  return <StudioExperience route="contacts" data={data} />;
};

export default ContactsPage;
